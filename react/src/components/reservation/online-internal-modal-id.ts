import { constructModalId } from "../../core/utils/helpers/modal-helpers";
import { PublizonRecord } from "../../core/utils/helpers/record";

// The WorkRecord counterpart of onlineInternalModalId in apps/material/helper.ts:
// same id, so either side opens the other's modal.
export const onlineInternalModalIdForRecord = ({ record }: PublizonRecord) =>
  constructModalId("online-internal-modal", [record.faustId]);
