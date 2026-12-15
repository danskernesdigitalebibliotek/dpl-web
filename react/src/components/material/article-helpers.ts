import { first, sortBy } from "lodash";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { orderManifestationsByYear } from "../../core/utils/helpers/general";
import { Manifestation } from "../../core/utils/types/entities";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { hasCorrectMaterialType } from "./material-buttons/helper";
import {
  hasCorrectAccess,
  hasCorrectAccessType,
  getWorkingAccessUrls
} from "./manifestation-access-helpers";

export const articleTypes = [
  ManifestationMaterialType.article,
  ManifestationMaterialType.paperArticle,
  ManifestationMaterialType.onlineArticle,
  ManifestationMaterialType.earticle,
  ManifestationMaterialType.review,
  ManifestationMaterialType.onlineReview
] as const;

/**
 * Whether a material type, such as "artikel (online)", is an article type.
 */
export const isArticleMaterialType = (materialType: string) =>
  articleTypes.some(
    (articleType) => articleType === materialType.toLowerCase()
  );

/**
 * Whether any of the manifestations has an article type among its types.
 */
export const isArticle = (manifestations: Manifestation[]) =>
  articleTypes.some((articleType) =>
    hasCorrectMaterialType(articleType, manifestations)
  );

/**
 * An access to an article online, as FBI's `access` offers it: read it in
 * Retriever, follow a working link to it, or order a digital copy.
 */
export type ArticleAccess = "retriever" | "external-link" | "digital-copy";

// The default article and its button both follow this order.
const preferredAccessOrder: ArticleAccess[] = [
  "retriever",
  "external-link",
  "digital-copy"
];

const hasArticleAccess = (
  articleAccess: ArticleAccess,
  articles: Manifestation[]
) => {
  switch (articleAccess) {
    case "retriever":
      return hasCorrectAccess("RetrieverService", articles);
    case "external-link": {
      const article = first(articles);

      return article ? getWorkingAccessUrls(article).length > 0 : false;
    }
    case "digital-copy":
      return (
        hasCorrectAccess("DigitalArticleService", articles) &&
        hasCorrectMaterialType(ManifestationMaterialType.article, articles)
      );
  }
};

// A paper article carries both access types, so its digital copy counts too.
const canBeAccessedOnline = (articles: Manifestation[]) =>
  hasCorrectAccessType(AccessTypeCodeEnum.Online, articles) ||
  hasCorrectAccess("DigitalArticleService", articles);

/**
 * The preferred access to the articles online, or null when there is none.
 */
export const findPreferredArticleAccess = (
  articles: Manifestation[]
): ArticleAccess | null => {
  if (!canBeAccessedOnline(articles)) {
    return null;
  }

  const availableAccess = preferredAccessOrder.filter((articleAccess) =>
    hasArticleAccess(articleAccess, articles)
  );

  return first(availableAccess) ?? null;
};

const getAccessRank = (article: Manifestation) => {
  const articleAccess = findPreferredArticleAccess([article]);

  return articleAccess
    ? preferredAccessOrder.indexOf(articleAccess)
    : preferredAccessOrder.length;
};

/**
 * The article to show when none is requested: the newest of those with the
 * best access, or the newest article when none can be accessed.
 */
export const getDefaultArticle = (articles: Manifestation[]) => {
  // Copied, since the ordering sorts in place.
  const newestFirst = orderManifestationsByYear([...articles]);
  // sortBy is stable, so articles with the same rank stay newest first.
  const bestAccessFirst = sortBy(newestFirst, getAccessRank);

  return first(bestAccessFirst) ?? null;
};

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  describe("getDefaultArticle", () => {
    const createArticle = (
      pid: string,
      year: string,
      access: { __typename: string; status?: string; url?: string }[]
    ) =>
      ({
        pid,
        materialTypes: [{ materialTypeSpecific: { display: "artikel" } }],
        accessTypes: [{ code: AccessTypeCodeEnum.Online }],
        access,
        edition: { publicationYear: { display: year } }
      }) as unknown as Manifestation;

    const retriever = { __typename: "RetrieverService" };
    const workingLink = {
      __typename: "AccessUrl",
      status: LinkStatusEnum.Ok,
      url: "https://example.com"
    };
    const brokenLink = {
      __typename: "AccessUrl",
      status: LinkStatusEnum.Gone,
      url: "https://example.com"
    };
    const digitalCopy = { __typename: "DigitalArticleService" };

    it("prefers Retriever over a working link over a digital copy", () => {
      const digitalCopyArticle = createArticle("copy", "2024", [digitalCopy]);
      const linkArticle = createArticle("link", "2010", [workingLink]);
      const retrieverArticle = createArticle("retriever", "1990", [retriever]);

      expect(
        getDefaultArticle([digitalCopyArticle, linkArticle, retrieverArticle])
      ).toBe(retrieverArticle);
      expect(getDefaultArticle([digitalCopyArticle, linkArticle])).toBe(
        linkArticle
      );
    });

    it("picks the newest article among those with the same access", () => {
      const older = createArticle("older", "2001", [retriever]);
      const newer = createArticle("newer", "2019", [retriever]);

      expect(getDefaultArticle([older, newer])).toBe(newer);
    });

    it("does not count a broken link as access to the article", () => {
      const brokenLinkArticle = createArticle("broken", "2024", [brokenLink]);
      const digitalCopyArticle = createArticle("copy", "2000", [digitalCopy]);

      expect(getDefaultArticle([brokenLinkArticle, digitalCopyArticle])).toBe(
        digitalCopyArticle
      );
    });

    it("falls back to the newest article when none can be accessed", () => {
      const older = createArticle("older", "2001", []);
      const newer = createArticle("newer", "2019", []);

      expect(getDefaultArticle([older, newer])).toBe(newer);
    });

    it("leaves the given list in its order", () => {
      const older = createArticle("older", "2001", []);
      const newer = createArticle("newer", "2019", []);
      const articles = [older, newer];

      getDefaultArticle(articles);

      expect(articles).toEqual([older, newer]);
    });
  });
}
