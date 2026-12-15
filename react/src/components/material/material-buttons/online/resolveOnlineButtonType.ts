import { first, partition } from "lodash";
import { AccessTypeCodeEnum } from "../../../../core/dbc-gateway/generated/graphql";
import { isUrlValid } from "../../../../core/utils/helpers/url";
import { Manifestation } from "../../../../core/utils/types/entities";
import { findPreferredArticleAccess, isArticle } from "../../article-helpers";
import {
  hasCorrectAccess,
  hasCorrectAccessType,
  isActiveAccessUrl,
  ManifestationAccessUrl
} from "../../manifestation-access-helpers";
import {
  DigitalLoanableManifestation,
  getDigitalLoanableManifestation
} from "../../../../core/utils/helpers/digital-loanable-manifestation";

/**
 * The online button a set of manifestations resolves to.
 *
 * - `internal`: an e-book or audiobook loaned through eReolen. Opens the
 *   in-app reader or player rather than leaving the site, and carries the
 *   manifestation it lends so the buttons and the availability text act on it.
 * - `external`: a link out to another service, e.g. Filmstriben or
 *   eReolen Global. Carries the access url to link to.
 * - `digital-article`: an article ordered through the Digital Article
 *   Service and delivered by email.
 * - `retriever-article`: an article read in the Retriever archive.
 */
export type OnlineButtonType =
  | { type: "internal"; loanableManifestation: DigitalLoanableManifestation }
  | { type: "external"; access: ManifestationAccessUrl }
  | { type: "digital-article" }
  | { type: "retriever-article" };

/**
 * Picks the access url to link to, preferring DBC Webarkiv over other origins.
 */
const findActiveAccessUrl = (manifestations: Manifestation[]) => {
  const manifestation = first(manifestations);
  const [validAccessUrls, invalidAccessUrls] = partition(
    (manifestation?.access ?? []).filter(isActiveAccessUrl),
    (accessUrl: ManifestationAccessUrl) => isUrlValid(accessUrl.url)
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
 * Online buttons are only considered if the material has an online access
 * type. This way we avoid showing both physical and online action buttons at
 * once. Articles decide their own access in findPreferredArticleAccess.
 */
const hasOnlineAccess = (manifestations: Manifestation[]) =>
  hasCorrectAccessType(AccessTypeCodeEnum.Online, manifestations);

const resolveArticleButtonType = (
  articles: Manifestation[]
): OnlineButtonType | null => {
  switch (findPreferredArticleAccess(articles)) {
    case "retriever":
      return { type: "retriever-article" };
    case "external-link": {
      const access = findActiveAccessUrl(articles);

      return access ? { type: "external", access } : null;
    }
    case "digital-copy":
      return { type: "digital-article" };
    default:
      return null;
  }
};

/**
 * Decides which online button, if any, the given manifestations support.
 */
export const resolveOnlineButtonType = (
  manifestations: Manifestation[]
): OnlineButtonType | null => {
  if (isArticle(manifestations)) {
    return resolveArticleButtonType(manifestations);
  }

  if (!hasOnlineAccess(manifestations)) {
    return null;
  }

  const loanableManifestation = getDigitalLoanableManifestation(manifestations);
  if (loanableManifestation) {
    return { type: "internal", loanableManifestation };
  }

  // External access, e.g. Filmstriben or eReolen Global.
  if (hasCorrectAccess("AccessUrl", manifestations)) {
    const access = findActiveAccessUrl(manifestations);

    return access ? { type: "external", access } : null;
  }

  if (hasCorrectAccess("RetrieverService", manifestations)) {
    return { type: "retriever-article" };
  }

  return null;
};
