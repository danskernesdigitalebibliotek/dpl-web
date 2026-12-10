import {
  type Holdings,
  type HoldingsMaterial
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { ManifestationHoldings } from "../../components/find-on-shelf/types";

// The service-layer-v2 counterparts of the FBS holdings helpers in helper.ts,
// which stay there for the reservation list.

export const getTotalHoldings = (holdings: Holdings) =>
  holdings.records.reduce(
    (total, { branches }) =>
      total +
      branches.reduce((sum, { materials }) => sum + materials.length, 0),
    0
  );

export const getTotalReservations = (holdings: Holdings) =>
  holdings.records.reduce((total, { reservations }) => total + reservations, 0);

export const totalAvailableMaterials = (
  materials: readonly HoldingsMaterial[]
) => materials.filter(({ available }) => available).length;

export const isAnyManifestationAvailableOnBranch = (
  libraryBranches: ManifestationHoldings
) =>
  libraryBranches.some(({ holding }) =>
    holding.materials.some(({ available }) => available)
  );

export const totalBranchesHaveMaterial = (
  manifestationHoldings: ManifestationHoldings[]
) => manifestationHoldings.filter(isAnyManifestationAvailableOnBranch).length;
