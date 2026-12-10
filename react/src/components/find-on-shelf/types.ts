import { HoldingsLogisticsV1 } from "../../core/fbs/model";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

// This type is preferrably supposed to be used for matching record +
// holding pairs so the holding corresponds to the record.
export type ManifestationHoldings = {
  record: WorkRecord;
  holding: HoldingsLogisticsV1;
}[];
