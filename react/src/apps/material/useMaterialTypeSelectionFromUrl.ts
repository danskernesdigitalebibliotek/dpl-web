import { useEffect } from "react";
import { parseAsString, useQueryStates } from "nuqs";
import { ManifestationChoice } from "../../components/material/manifestation-picker/manifestation-picker-helpers";
import { Work } from "../../core/utils/types/entities";
import {
  getArticleRequest,
  getSelectionRequest,
  resolveMaterialTypeSelection
} from "./helper";

const requestParsers = {
  materialType: parseAsString,
  manifestationId: parseAsString,
  access: parseAsString
};

// The material type keeps its existing `?type` name in the URL.
const requestUrlKeys = { urlKeys: { materialType: "type" } };

/**
 * The material type the material page shows, with its manifestations. The URL
 * names an article by its `?manifestationId`, plus its `?access` when that is
 * not the article's preferred one, and any other material type by its
 * `?type`. A missing or unknown selection is replaced in the URL by the
 * fallback that is shown, and an article requested by type is replaced by its
 * manifestation id.
 */
export const useMaterialTypeSelectionFromUrl = (work: Work | null) => {
  const [requested, setRequested] = useQueryStates(
    requestParsers,
    requestUrlKeys
  );

  const materialTypeSelection = work
    ? resolveMaterialTypeSelection(work, requested)
    : null;
  const resolvedRequest = materialTypeSelection
    ? getSelectionRequest(materialTypeSelection)
    : null;
  const resolvedMaterialType = resolvedRequest?.materialType ?? null;
  const resolvedManifestationId = resolvedRequest?.manifestationId ?? null;
  const resolvedAccess = resolvedRequest?.access ?? null;

  // Write the resolved selection back, so the URL always names what is shown.
  useEffect(() => {
    const isSelectionResolved =
      resolvedMaterialType !== null || resolvedManifestationId !== null;
    const isUrlOutOfStep =
      resolvedMaterialType !== requested.materialType ||
      resolvedManifestationId !== requested.manifestationId ||
      resolvedAccess !== requested.access;

    if (isSelectionResolved && isUrlOutOfStep) {
      setRequested({
        materialType: resolvedMaterialType,
        manifestationId: resolvedManifestationId,
        access: resolvedAccess
      });
    }
  }, [
    resolvedMaterialType,
    resolvedManifestationId,
    resolvedAccess,
    requested.materialType,
    requested.manifestationId,
    requested.access,
    setRequested
  ]);

  const selectMaterialType = (materialType: string) =>
    setRequested({ materialType, manifestationId: null, access: null });

  const selectManifestation = ({
    manifestation,
    access
  }: ManifestationChoice) =>
    setRequested(getArticleRequest(manifestation, access));

  return { materialTypeSelection, selectMaterialType, selectManifestation };
};
