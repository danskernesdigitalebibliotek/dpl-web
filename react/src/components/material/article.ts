import { first } from "lodash";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { Manifestation } from "../../core/utils/types/entities";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import {
  hasCorrectAccess,
  hasCorrectAccessType,
  hasCorrectMaterialType,
  isWorkingAccessUrl
} from "./material-buttons/helper";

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

// An article's button follows this order.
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
    case "external-link":
      return first(articles)?.access.some(isWorkingAccessUrl) ?? false;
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
export const findArticleAccess = (
  articles: Manifestation[]
): ArticleAccess | null => {
  if (!canBeAccessedOnline(articles)) {
    return null;
  }

  return (
    preferredAccessOrder.find((articleAccess) =>
      hasArticleAccess(articleAccess, articles)
    ) ?? null
  );
};
