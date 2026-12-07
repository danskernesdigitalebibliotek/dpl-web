import { useState } from "react";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { getIdFromUrlHash, HashPrefix } from "../../core/utils/helpers/url";
import { Pid } from "../../core/utils/types/ids";

const disclosureNames = ["reviews", "editions", "details"] as const;

export type MaterialUrlState = {
  materialType: string | null;
  setMaterialType: (materialType: string) => void;
  openDisclosures: { reviews: boolean; editions: boolean; details: boolean };
  /** The edition a link pointed at, if any. */
  linkedManifestationPid: Pid | null;
};

/**
 * The one place the material page reads and writes its URL: the selected
 * material type, and which disclosure a link asks to have opened.
 */
export const useMaterialUrlState = (): MaterialUrlState => {
  const [materialType, setMaterialType] = useQueryState(
    "type",
    parseAsString.withOptions({ history: "replace" })
  );
  const [disclosure] = useQueryState(
    "disclosure",
    parseAsStringLiteral(disclosureNames)
  );
  // A hash that points at an edition or a review opens the disclosure it is in.
  const [linkedIds] = useState(() => ({
    manifestation: getIdFromUrlHash(HashPrefix.MANIFESTATION) as Pid | null,
    review: getIdFromUrlHash(HashPrefix.REVIEW)
  }));

  return {
    materialType,
    setMaterialType,
    openDisclosures: {
      reviews: disclosure === "reviews" || linkedIds.review !== null,
      editions: disclosure === "editions" || linkedIds.manifestation !== null,
      details: disclosure === "details"
    },
    linkedManifestationPid: linkedIds.manifestation
  };
};
