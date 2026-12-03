import { first, partition } from "lodash";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../dbc-gateway/generated/graphql";
import { Manifestation } from "../types/entities";
import { FaustId } from "../types/ids";
import { ManifestationMaterialType } from "../types/material-type";
import {
  DigitalLoanableManifestation,
  getDigitalLoanableManifestation
} from "./digital-loanable-manifestation";
import {
  convertPostIdToFaustId,
  getAllFaustIds,
  inStableOrder
} from "./general";
import { isUrlValid } from "./url";
import {
  getAccessesOfType,
  getIssueFrequency,
  hasCorrectAccess,
  hasCorrectAccessType,
  hasCorrectMaterialType,
  isArticle,
  IssueFrequency,
  ManifestationAccessOf
} from "./manifestation-access";
import { NonEmptyArray } from "./non-empty-array";

/**
 * What a patron can do with a set of manifestations. Buttons, modals and
 * availability texts are all derived from this one answer, so they agree.
 *
 * - `reserve-physical`: a physical material reserved through FBS. A
 *   periodical is reserved by issue, so it carries how often issues come out.
 * - `loan-digital`: an e-book or audiobook loaned and opened in the reader or
 *   player. Carries the manifestation it lends.
 * - `open-external-link`: a link out to another service, e.g. Filmstriben.
 * - `order-digital-article`: an article ordered through the Digital Article
 *   Service and delivered by email. Carries the manifestation that offers it.
 * - `read-retriever-article`: an article read in the Retriever archive.
 * - `unavailable`: nothing the library can offer.
 */
export type MaterialAction =
  | {
      kind: "reserve-physical";
      manifestations: NonEmptyArray<Manifestation>;
      faustIds: FaustId[];
      issues: IssueFrequency;
    }
  | {
      kind: "loan-digital";
      loanableManifestation: DigitalLoanableManifestation;
    }
  | {
      kind: "open-external-link";
      access: ManifestationAccessOf<"AccessUrl">;
      manifestations: NonEmptyArray<Manifestation>;
    }
  | { kind: "order-digital-article"; manifestation: Manifestation }
  | {
      kind: "read-retriever-article";
      manifestation: Manifestation;
      retrieverId: string;
    }
  | { kind: "unavailable" };

export type MaterialActionOf<Kind extends MaterialAction["kind"]> = Extract<
  MaterialAction,
  { kind: Kind }
>;

/** One edition of a work, and what a patron can do with it. */
export type Edition = { manifestation: Manifestation; action: MaterialAction };

/**
 * The record whose issues a periodical is reserved by: that of its first
 * manifestation. Null for an action that is not reserved by issue.
 */
export const getIssueRecordId = (action: MaterialAction): FaustId | null =>
  action.kind === "reserve-physical" && action.issues !== "none"
    ? convertPostIdToFaustId(action.manifestations[0].pid)
    : null;

export const isArticleAction = (action: MaterialAction) =>
  action.kind === "order-digital-article" ||
  action.kind === "read-retriever-article";

const unavailable: MaterialAction = { kind: "unavailable" };

/**
 * Picks the access url to link to, preferring DBC Webarkiv over other origins.
 */
const findActiveAccessUrl = ([manifestation]: NonEmptyArray<Manifestation>) => {
  const accessUrls = getAccessesOfType(manifestation, "AccessUrl");
  const activeAccessUrls = accessUrls.filter(
    (accessUrl) => accessUrl.status === LinkStatusEnum.Ok
  );
  const [validAccessUrls, invalidAccessUrls] = partition(
    activeAccessUrls,
    (accessUrl) => isUrlValid(accessUrl.url)
  );

  // Invalid URLs are skipped and logged.
  invalidAccessUrls.forEach(({ origin, url }) => {
    // eslint-disable-next-line no-console
    console.error("AccessUrl is invalid", {
      pid: manifestation.pid,
      origin,
      url
    });
  });

  return (
    validAccessUrls.find(({ origin }) => origin === "DBC Webarkiv") ??
    first(validAccessUrls)
  );
};

/**
 * Online actions are only considered if the material has an online access
 * type, or it has a DigitalArticleService access and is an article. This way
 * a material never gets both a physical and an online action.
 */
const hasOnlineAccess = (manifestations: Manifestation[]) =>
  hasCorrectAccessType(AccessTypeCodeEnum.Online, manifestations) ||
  (hasCorrectAccess("DigitalArticleService", manifestations) &&
    isArticle(manifestations));

const findRetrieverArticle = (manifestations: Manifestation[]) => {
  const articles = manifestations.map((manifestation) => ({
    manifestation,
    retrieverId: first(getAccessesOfType(manifestation, "RetrieverService"))?.id
  }));

  return articles.find(({ retrieverId }) => retrieverId !== undefined);
};

/**
 * Whether the manifestations are a physical material that is reserved.
 *
 * A material is physical or online, never both. Articles are the sanctioned
 * exception: a paper article carries both access types, and the digital
 * article order must still be offered for it. Articles are therefore never
 * reserved physically.
 */
export const isReservedPhysically = (manifestations: Manifestation[]) =>
  hasCorrectAccessType(AccessTypeCodeEnum.Physical, manifestations) &&
  !isArticle(manifestations);

/** Decides what a patron can do with the given manifestations. */
export const resolveMaterialAction = (
  manifestations: NonEmptyArray<Manifestation>
): MaterialAction => {
  if (isReservedPhysically(manifestations)) {
    return {
      kind: "reserve-physical",
      manifestations,
      faustIds: getAllFaustIds(manifestations),
      issues: getIssueFrequency(manifestations)
    };
  }

  if (!hasOnlineAccess(manifestations)) {
    return unavailable;
  }

  const loanableManifestation = getDigitalLoanableManifestation(manifestations);
  if (loanableManifestation) {
    return { kind: "loan-digital", loanableManifestation };
  }

  // External access, e.g. Filmstriben or eReolen Global.
  if (hasCorrectAccess("AccessUrl", manifestations)) {
    const access = findActiveAccessUrl(manifestations);

    return access
      ? { kind: "open-external-link", access, manifestations }
      : unavailable;
  }

  const digitalArticle = manifestations.find((manifestation) =>
    hasCorrectAccess("DigitalArticleService", [manifestation])
  );
  if (
    digitalArticle &&
    hasCorrectMaterialType(ManifestationMaterialType.article, manifestations)
  ) {
    return { kind: "order-digital-article", manifestation: digitalArticle };
  }

  const retrieverArticle = findRetrieverArticle(manifestations);
  if (retrieverArticle?.retrieverId) {
    return {
      kind: "read-retriever-article",
      manifestation: retrieverArticle.manifestation,
      retrieverId: retrieverArticle.retrieverId
    };
  }

  return unavailable;
};

/** Identifies an action, so the same action resolved twice is recognised. */
export const getMaterialActionKey = (action: MaterialAction) => {
  switch (action.kind) {
    case "reserve-physical":
      return `${action.kind}:${inStableOrder(action.faustIds).join(",")}`;
    case "loan-digital":
      return `${action.kind}:${action.loanableManifestation.manifestation.pid}`;
    case "open-external-link":
      return `${action.kind}:${action.access.url}`;
    case "order-digital-article":
    case "read-retriever-article":
      return `${action.kind}:${action.manifestation.pid}`;
    case "unavailable":
      return action.kind;
  }
};
