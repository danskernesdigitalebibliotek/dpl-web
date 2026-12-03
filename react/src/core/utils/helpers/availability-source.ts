import { AccessTypeCodeEnum } from "../../dbc-gateway/generated/graphql";
import { Manifestation } from "../types/entities";
import { FaustId, PublizonIdentifier } from "../types/ids";
import { getPublizonManifestation } from "./digital-loanable-manifestation";
import { getAllFaustIds, inStableOrder } from "./general";
import { hasCorrectAccessType, isArticle } from "./manifestation-access";
import { isReservedPhysically } from "./material-action";

/**
 * Who knows whether a material is available.
 *
 * - `always-available`: nobody is asked. Articles are always available.
 * - `physical`: FBS, about the records with these faust ids.
 * - `online`: the lending provider, about the edition it lends. Without an
 *   identifier the material is outside the e-book service and nobody is asked.
 */
export type AvailabilitySource =
  | { kind: "always-available" }
  | { kind: "physical"; faustIds: FaustId[] }
  | { kind: "online"; identifier: PublizonIdentifier | null };

/**
 * Decides who to ask about the availability of the given manifestations. A
 * material that is reserved physically is always asked about at FBS, so its
 * label and its buttons agree.
 */
export const resolveAvailabilitySource = (
  manifestations: Manifestation[]
): AvailabilitySource => {
  if (isArticle(manifestations)) {
    return { kind: "always-available" };
  }

  const isOnline = hasCorrectAccessType(
    AccessTypeCodeEnum.Online,
    manifestations
  );

  if (isOnline && !isReservedPhysically(manifestations)) {
    // The provider's answer about the lent edition, whether or not our reader
    // or player can open its type.
    const identifier =
      getPublizonManifestation(manifestations)?.identifier ?? null;

    return { kind: "online", identifier };
  }

  return {
    kind: "physical",
    faustIds: inStableOrder(getAllFaustIds(manifestations))
  };
};
