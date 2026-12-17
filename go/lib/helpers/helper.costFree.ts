import { LoanDecision, isCostFreeLoan } from "@danskernesdigitalebibliotek/dpl-service-layer"

import {
  isDigitalMaterialType,
  isPodcastMaterialType,
} from "@/components/pages/workPageLayout/helper"
import { ManifestationWorkPageFragment } from "@/lib/graphql/generated/fbi/graphql"
import { getPublizonIdentifierFromManifestation } from "@/lib/helpers/ids"

// The fields the cost-free ("BLÅ") check reads. Both the work page and the
// search teaser fragments carry them.
export type TCostFreeManifestation = Pick<
  ManifestationWorkPageFragment,
  "identifiers" | "materialTypes"
>

const getMaterialTypeCode = (manifestation: TCostFreeManifestation) =>
  manifestation.materialTypes[0]?.materialTypeSpecific.code

// The id a digital manifestation has with the digital providers: its Publizon
// id, else its ISBN. Physical manifestations have none.
export const getDigitalMaterialId = (manifestation: TCostFreeManifestation): string | undefined =>
  isDigitalMaterialType(getMaterialTypeCode(manifestation))
    ? getPublizonIdentifierFromManifestation(manifestation)
    : undefined

export const getDigitalMaterialIds = (manifestations: TCostFreeManifestation[]): string[] =>
  manifestations.map(getDigitalMaterialId).filter((id): id is string => !!id)

// Whether a manifestation is cost-free ("BLÅ"), given its loan decision.
// Podcasts always are. Other digital manifestations are when the decision
// says so. Physical ones never are.
export const isCostFree = (
  manifestation: TCostFreeManifestation,
  decision: LoanDecision | undefined
): boolean => {
  const code = getMaterialTypeCode(manifestation)
  if (isPodcastMaterialType(code)) return true
  return isDigitalMaterialType(code) && isCostFreeLoan(decision?.loanProvider)
}

// As isCostFree, with the decision looked up by the manifestation's id.
export const isManifestationCostFree = (
  manifestation: TCostFreeManifestation,
  decisions: Record<string, LoanDecision>
): boolean => {
  const materialId = getDigitalMaterialId(manifestation)
  return isCostFree(manifestation, materialId ? decisions[materialId] : undefined)
}

// The newest cost-free manifestation, else the newest. Expects newest first.
export const getPreferredManifestation = <TManifestation extends TCostFreeManifestation>(
  manifestations: TManifestation[],
  decisions: Record<string, LoanDecision>
): TManifestation | undefined =>
  manifestations.find(manifestation => isManifestationCostFree(manifestation, decisions)) ??
  manifestations[0]
