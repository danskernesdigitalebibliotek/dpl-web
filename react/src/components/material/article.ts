import { Manifestation } from "../../core/utils/types/entities";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { hasCorrectMaterialType } from "./material-buttons/helper";

export const articleTypes = [
  ManifestationMaterialType.article,
  ManifestationMaterialType.paperArticle,
  ManifestationMaterialType.onlineArticle,
  ManifestationMaterialType.earticle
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
