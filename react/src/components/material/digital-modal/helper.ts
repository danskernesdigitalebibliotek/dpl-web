import { type CopyRequestStatus } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { UseTextFunction } from "../../../core/utils/text";
import { Pid } from "../../../core/utils/types/ids";

export const createDigitalModalId = (id: Pid) => `digital-modal-${id}`;

export const constantCaseToTitleCase = (string: string) => {
  return string
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
};

// v2 only answers with statuses it knows, so each has a feedback text.
export const getResponseMessage = (
  status: CopyRequestStatus | undefined,
  t: UseTextFunction
) =>
  status
    ? t(`orderDigitalCopyFeedback${constantCaseToTitleCase(status)}Text`)
    : null;
