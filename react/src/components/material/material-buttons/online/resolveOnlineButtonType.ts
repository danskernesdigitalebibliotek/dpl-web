import { first, partition } from "lodash";
import {
  type RecordAccess,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { LinkStatusEnum } from "../../../../core/dbc-gateway/generated/graphql";
import { isUrlValid } from "../../../../core/utils/helpers/url";
import { ManifestationMaterialType } from "../../../../core/utils/types/material-type";
import {
  DigitalLoanableRecord,
  getDigitalLoanableRecord,
  hasAccess,
  hasAccessType,
  hasMaterialType,
  isArticle
} from "../../../../core/utils/helpers/record";

type RecordAccessUrl = Extract<RecordAccess, { type: "url" }>;

/**
 * The online button a set of records resolves to.
 *
 * - `internal`: an e-book or audiobook loaned through eReolen. Opens the
 *   in-app reader or player rather than leaving the site, and carries the
 *   record it lends so the buttons and the availability text act on it.
 * - `external`: a link out to another service, e.g. Filmstriben or
 *   eReolen Global. Carries the access url to link to.
 * - `digital-article`: an article ordered through the Digital Article
 *   Service and delivered by email.
 * - `retriever-article`: an article read in the Retriever archive.
 */
export type OnlineButtonType =
  | { type: "internal"; loanableRecord: DigitalLoanableRecord }
  | { type: "external"; access: RecordAccessUrl }
  | { type: "digital-article" }
  | { type: "retriever-article" };

const isActiveAccessUrl = (access: RecordAccess): access is RecordAccessUrl =>
  access.type === "url" && access.status === LinkStatusEnum.Ok;

/**
 * Picks the access url to link to, preferring DBC Webarkiv over other origins.
 */
const findActiveAccessUrl = (records: readonly WorkRecord[]) => {
  const record = first(records);
  const [validAccessUrls, invalidAccessUrls] = partition(
    (record?.access ?? []).filter(isActiveAccessUrl),
    (accessUrl: RecordAccessUrl) => isUrlValid(accessUrl.url)
  );

  // Invalid URLs are skipped and logged.
  invalidAccessUrls.forEach(({ origin, url }) => {
    // eslint-disable-next-line no-console
    console.error("AccessUrl is invalid", {
      pid: record?.pid,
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
 * Online buttons are only considered if the material has an online access type,
 * or it has a DigitalArticleService access and is an article. This way we avoid
 * showing both physical and online action buttons at once.
 */
const hasOnlineAccess = (records: readonly WorkRecord[]) =>
  hasAccessType("ONLINE", records) ||
  (hasAccess("digitalArticle", records) && isArticle(records));

/**
 * Decides which online button, if any, the given records support.
 */
export const resolveOnlineButtonType = (
  records: readonly WorkRecord[]
): OnlineButtonType | null => {
  if (!hasOnlineAccess(records)) {
    return null;
  }

  const loanableRecord = getDigitalLoanableRecord(records);
  if (loanableRecord) {
    return { type: "internal", loanableRecord };
  }

  // External access, e.g. Filmstriben or eReolen Global.
  if (hasAccess("url", records)) {
    const access = findActiveAccessUrl(records);

    return access ? { type: "external", access } : null;
  }

  if (
    hasAccess("digitalArticle", records) &&
    hasMaterialType(ManifestationMaterialType.article, records)
  ) {
    return { type: "digital-article" };
  }

  if (hasAccess("retriever", records)) {
    return { type: "retriever-article" };
  }

  return null;
};
