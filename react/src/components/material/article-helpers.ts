import { first, sortBy, uniqBy } from "lodash";
import {
  AccessTypeCodeEnum,
  LinkStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { orderManifestationsByYear } from "../../core/utils/helpers/general";
import { UseTextFunction } from "../../core/utils/text";
import { Manifestation } from "../../core/utils/types/entities";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { hasCorrectMaterialType } from "./material-buttons/helper";
import {
  hasCorrectAccess,
  hasCorrectAccessType,
  getWorkingAccessUrls,
  ManifestationAccessUrl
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
 * Retriever, follow a working link to it, or order a digital copy. A link
 * carries the access url it was found in.
 */
export type ArticleAccess =
  | { kind: "retriever" }
  | { kind: "external-link"; accessUrl: ManifestationAccessUrl }
  | { kind: "digital-copy" };

// The default article and its button both follow this order.
const preferredAccessOrder: ArticleAccess["kind"][] = [
  "retriever",
  "external-link",
  "digital-copy"
];

/**
 * The site an access url links to, without "www.", e.g. "doi.org".
 */
export const getAccessUrlHost = (accessUrl: ManifestationAccessUrl) =>
  new URL(accessUrl.url).hostname.replace(/^www\./, "");

/**
 * The working links to the article, one per site, with DBC Webarkiv first.
 */
const getExternalLinks = (article: Manifestation): ArticleAccess[] => {
  const workingAccessUrls = getWorkingAccessUrls(article);
  const linksPerSite = uniqBy(workingAccessUrls, getAccessUrlHost);

  return linksPerSite.map((accessUrl) => ({
    kind: "external-link",
    accessUrl
  }));
};

const getAccessesOfKind = (
  kind: ArticleAccess["kind"],
  article: Manifestation
): ArticleAccess[] => {
  switch (kind) {
    case "retriever":
      return hasCorrectAccess("RetrieverService", [article])
        ? [{ kind: "retriever" }]
        : [];
    case "external-link":
      return getExternalLinks(article);
    case "digital-copy": {
      const isArticleLike =
        hasCorrectMaterialType(ManifestationMaterialType.article, [article]) ||
        hasCorrectMaterialType(ManifestationMaterialType.review, [article]) ||
        hasCorrectMaterialType(ManifestationMaterialType.onlineReview, [
          article
        ]);

      const canBeAccessedThroughDigitalArticleService = hasCorrectAccess(
        "DigitalArticleService",
        [article]
      );

      if (isArticleLike && canBeAccessedThroughDigitalArticleService) {
        return [{ kind: "digital-copy" }];
      }

      return [];
    }
  }
};

// A paper article carries both access types, so its digital copy counts too.
const canBeAccessedOnline = (article: Manifestation) =>
  hasCorrectAccessType(AccessTypeCodeEnum.Online, [article]) ||
  hasCorrectAccess("DigitalArticleService", [article]);

/**
 * Every access to the article online, preferred first.
 */
export const getArticleAccesses = (article: Manifestation): ArticleAccess[] =>
  canBeAccessedOnline(article)
    ? preferredAccessOrder.flatMap((kind) => getAccessesOfKind(kind, article))
    : [];

/**
 * The access the page uses for the article when none is chosen, or null when
 * it cannot be accessed online.
 */
export const findPreferredArticleAccess = (article: Manifestation) =>
  first(getArticleAccesses(article)) ?? null;

/**
 * Names an access among its article's accesses, e.g. "retriever" or
 * "external-link:doi.org". Links are told apart by their site.
 */
export const getArticleAccessKey = (access: ArticleAccess) => {
  switch (access.kind) {
    case "retriever":
    case "digital-copy":
      return access.kind;
    case "external-link":
      return `external-link:${getAccessUrlHost(access.accessUrl)}`;
  }
};

/**
 * What the access does for the patron, e.g. where a link leads.
 */
export const getAccessHelpText = (
  access: ArticleAccess,
  t: UseTextFunction
) => {
  switch (access.kind) {
    case "retriever":
      return t("articleAccessRetrieverHelpText");
    case "external-link":
      return t("articleAccessExternalLinkHelpText", {
        placeholders: { "@host": getAccessUrlHost(access.accessUrl) }
      });
    case "digital-copy":
      return t("articleAccessDigitalCopyHelpText");
  }
};

const getAccessRank = (article: Manifestation) => {
  const articleAccess = findPreferredArticleAccess(article);

  return articleAccess
    ? preferredAccessOrder.indexOf(articleAccess.kind)
    : preferredAccessOrder.length;
};

/**
 * The articles, newest first. Leaves the given list as it is.
 */
export const getNewestFirst = (articles: Manifestation[]) =>
  // Copied, since the ordering sorts in place.
  orderManifestationsByYear([...articles]);

/**
 * The article to show when none is requested: the newest of those with the
 * best access, or the newest article when none can be accessed.
 */
export const getDefaultArticle = (articles: Manifestation[]) => {
  const newestFirst = getNewestFirst(articles);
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

  describe("getArticleAccesses", () => {
    const createArticle = (
      access: {
        __typename: string;
        status?: string;
        url?: string;
        origin?: string;
      }[],
      accessTypeCode = AccessTypeCodeEnum.Online,
      materialType = "artikel"
    ) =>
      ({
        pid: "870971-tsart:1",
        materialTypes: [{ materialTypeSpecific: { display: materialType } }],
        accessTypes: [{ code: accessTypeCode }],
        access,
        edition: { publicationYear: { display: "2020" } }
      }) as unknown as Manifestation;

    const link = (
      url: string,
      origin = "Tidsskrift",
      status = LinkStatusEnum.Ok
    ) => ({
      __typename: "AccessUrl",
      status,
      url,
      origin
    });

    it("lists every access, preferred first", () => {
      const article = createArticle([
        { __typename: "DigitalArticleService" },
        link("https://tidsskrift.dk/a"),
        { __typename: "RetrieverService" }
      ]);

      expect(getArticleAccesses(article).map(getArticleAccessKey)).toEqual([
        "retriever",
        "external-link:tidsskrift.dk",
        "digital-copy"
      ]);
    });

    it("offers one link per site, DBC Webarkiv first, and skips broken links", () => {
      const article = createArticle([
        link("https://www.doi.org/1"),
        link("https://doi.org/2"),
        link("https://broken.dk", "Broken", LinkStatusEnum.Gone),
        link("https://webarkiv.dbc.dk/1", "DBC Webarkiv")
      ]);

      expect(getArticleAccesses(article).map(getArticleAccessKey)).toEqual([
        "external-link:webarkiv.dbc.dk",
        "external-link:doi.org"
      ]);
    });

    it("offers nothing for an article that cannot be accessed online", () => {
      const article = createArticle(
        [{ __typename: "RetrieverService" }],
        AccessTypeCodeEnum.Physical
      );

      expect(getArticleAccesses(article)).toEqual([]);
    });

    it.each(["anmeldelse", "anmeldelse (online)"])(
      "offers a digital copy of a review (%s)",
      (materialType) => {
        const review = createArticle(
          [{ __typename: "DigitalArticleService" }],
          AccessTypeCodeEnum.Online,
          materialType
        );

        expect(getArticleAccesses(review)).toEqual([{ kind: "digital-copy" }]);
      }
    );
  });

  describe("getAccessHelpText", () => {
    // Echoes the key and its placeholders, so the test can tell texts apart.
    const t: UseTextFunction = (key, options) =>
      [key, ...Object.values(options?.placeholders ?? {})].join(" ");

    it("names the site a link leads to", () => {
      const access: ArticleAccess = {
        kind: "external-link",
        accessUrl: {
          __typename: "AccessUrl",
          url: "https://www.tidsskrift.dk/1",
          origin: "Tidsskrift",
          loginRequired: false,
          status: LinkStatusEnum.Ok
        }
      };

      expect(getAccessHelpText(access, t)).toBe(
        "articleAccessExternalLinkHelpText tidsskrift.dk"
      );
    });
  });
}
