import {
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1
} from "../../fbs/model";
import { Loadable } from "./loadable";
import { MaterialAction, MaterialActionOf } from "./material-action";
import {
  PhysicalReservation,
  resolvePhysicalReservation
} from "./physical-reservation";

/**
 * A material action together with the data its buttons and texts need. Only
 * a physical reservation needs any: how the material can be reserved.
 */
export type PreparedMaterialAction =
  | Exclude<MaterialAction, MaterialActionOf<"reserve-physical">>
  | (MaterialActionOf<"reserve-physical"> & {
      reservation: PhysicalReservation;
    });

export type AvailablePreparedMaterialAction = Exclude<
  PreparedMaterialAction,
  { kind: "unavailable" }
>;

/** Adds what FBS knows to an action. The holdings must be the action's own. */
export const prepareMaterialAction = (
  action: MaterialAction,
  fbs: {
    availability: Loadable<AvailabilityV3[]>;
    holdings: Loadable<HoldingsForBibliographicalRecordLogisticsV1[]>;
  }
): PreparedMaterialAction => {
  if (action.kind !== "reserve-physical") {
    return action;
  }

  return {
    ...action,
    reservation: resolvePhysicalReservation({
      manifestations: action.manifestations,
      ...fbs
    })
  };
};
