import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { isArticle, isPhysical } from "../../../core/utils/helpers/record";
import {
  OnlineButtonType,
  resolveOnlineButtonType
} from "./online/resolveOnlineButtonType";

export type MaterialButtonsType =
  { type: "physical" } | { type: "online"; online: OnlineButtonType };

/**
 * Decides which family of material buttons, if any, the given records
 * support. Callers render the unavailable notice when this returns null.
 *
 * Physical and online buttons must never show together. Articles are the
 * sanctioned exception: a paper article carries both access types, and the
 * digital article button must still show for it. Articles are therefore
 * excluded from the physical kind and fall through to online.
 */
export const resolveMaterialButtonsType = (
  records: readonly WorkRecord[]
): MaterialButtonsType | null => {
  if (isPhysical(records) && !isArticle(records)) {
    return { type: "physical" };
  }

  const online = resolveOnlineButtonType(records);

  return online ? { type: "online", online } : null;
};
