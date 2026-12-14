import { type WorkId as WorkIdV2 } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { WorkId } from "../../core/utils/types/ids";
import { MaterialGridItemProps } from "../material-grid/MaterialGrid";
import {
  MaterialGridFilterOption,
  MaterialGridFilterType
} from "./MaterialGridRelated.types";

export function prepareCreatorCql(creators: readonly string[]): string {
  if (creators.length === 0) return "";
  return creators.map((name) => `term.creator='${name}'`).join(" OR ");
}

export function toMaterialGridItems(
  workIds: readonly WorkIdV2[] = []
): MaterialGridItemProps[] {
  return workIds.map((workId) => ({ wid: workId as WorkId }));
}
export function getPreferredFallback(
  options: MaterialGridFilterOption[]
): MaterialGridFilterType | undefined {
  const preferred: MaterialGridFilterType[] = [
    "recommendation",
    "series",
    "author"
  ];
  return preferred.find((f) => options.some((o) => o.value === f));
}
