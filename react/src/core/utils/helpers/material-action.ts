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
import { getAllFaustIds } from "./general";
import {
  digitalArticleModalId,
  findOnShelfModalId,
  onlineInternalModalId,
  reservationModalId,
  retrieverModalId
} from "./modal-ids";
import { isUrlValid } from "./url";
import {
  getAccessesOfType,
  hasCorrectAccess,
  hasCorrectAccessType,
  hasCorrectMaterialType,
  isArticle,
  ManifestationAccessOf
} from "./manifestation-access";

/**
 * What a patron can do with a set of manifestations. Buttons, modals and
 * availability texts are all derived from this one answer, so they agree.
 *
 * - `reserve-physical`: a physical material reserved through FBS.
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
      manifestations: Manifestation[];
      faustIds: FaustId[];
    }
  | {
      kind: "loan-digital";
      loanableManifestation: DigitalLoanableManifestation;
    }
  | {
      kind: "open-external-link";
      access: ManifestationAccessOf<"AccessUrl">;
      manifestations: Manifestation[];
    }
  | { kind: "order-digital-article"; manifestation: Manifestation }
  | {
      kind: "read-retriever-article";
      manifestation: Manifestation;
      retrieverId: string;
    }
  | { kind: "unavailable" };

export type AvailableMaterialAction = Exclude<
  MaterialAction,
  { kind: "unavailable" }
>;

const unavailable: MaterialAction = { kind: "unavailable" };

/**
 * Picks the access url to link to, preferring DBC Webarkiv over other origins.
 */
const findActiveAccessUrl = (manifestations: Manifestation[]) => {
  const manifestation = first(manifestations);
  const accessUrls = manifestation
    ? getAccessesOfType(manifestation, "AccessUrl")
    : [];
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
      pid: manifestation?.pid,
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
 * Decides what a patron can do with the given manifestations.
 *
 * A material is physical or online, never both. Articles are the sanctioned
 * exception: a paper article carries both access types, and the digital
 * article order must still be offered for it. Articles are therefore never
 * reserved physically and fall through to the online actions.
 */
export const resolveMaterialAction = (
  manifestations: Manifestation[]
): MaterialAction => {
  const isPhysical = hasCorrectAccessType(
    AccessTypeCodeEnum.Physical,
    manifestations
  );

  if (isPhysical && !isArticle(manifestations)) {
    return {
      kind: "reserve-physical",
      manifestations,
      faustIds: getAllFaustIds(manifestations)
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
      return `${action.kind}:${[...action.faustIds].sort().join(",")}`;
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

/** The ids of the modals the buttons of an action can open. */
export const getModalIdsOfAction = (action: MaterialAction): string[] => {
  switch (action.kind) {
    case "reserve-physical":
      return [
        reservationModalId(action.faustIds),
        findOnShelfModalId(action.faustIds)
      ];
    case "loan-digital":
      return [onlineInternalModalId(action.loanableManifestation)];
    case "order-digital-article":
      return [digitalArticleModalId(action.manifestation.pid)];
    case "read-retriever-article":
      return [retrieverModalId(action.manifestation.pid)];
    case "open-external-link":
    case "unavailable":
      return [];
  }
};
