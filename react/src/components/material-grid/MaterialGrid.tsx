import * as React from "react";
import { useState } from "react";
import { WorkId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { UIMaterialGrid } from "./UIMaterialGrid";
import RecommendedMaterial from "../recommended-material/recommended-material";
import { useEventStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";
import { useText } from "../../core/utils/text";

export type MaterialGridItemProps = {
  wid: WorkId;
  materialType?: ManifestationMaterialType;
};

export type MaterialGridProps = {
  materials: MaterialGridItemProps[];
  title?: string;
  description?: string;
  initialMaximumDisplay?: number;
  // Show a button that reveals the materials beyond initialMaximumDisplay.
  // Without it, only the first initialMaximumDisplay materials are shown.
  useShowAllButton?: boolean;
};

const defaultIncrement: number = 4;

// Business logic states that there cannot be more than 100 items displayed.
// This limit should ideally be happening in the editor-input, but we'll
// add a safeguard here.
const maxAmount: number = 100;

const MaterialGrid: React.FC<MaterialGridProps> = ({
  materials,
  title,
  description,
  initialMaximumDisplay = defaultIncrement,
  useShowAllButton = false
}) => {
  const t = useText();
  const { track } = useEventStatistics();
  const [expanded, setExpanded] = useState(false);

  function handleShowAllMaterials() {
    // Tracked under the same Mapp event (47) as material clicks so DDF can see
    // grid engagement as a whole. A fixed marker distinguishes the "show more"
    // interaction from clicks on the materials themselves.
    track("click", {
      id: statistics.materialGridClick.id,
      name: statistics.materialGridClick.name,
      trackedData: "Klik på Materiale grids vis mere"
    });
    setExpanded(true);
  }

  if (!materials.length) {
    // eslint-disable-next-line no-console
    console.warn(`No materials to show for MaterialGrid: ${title}`);
    return null;
  }

  const canShowMore =
    useShowAllButton && materials.length > initialMaximumDisplay;

  return (
    <UIMaterialGrid
      title={title ?? null}
      description={description ?? null}
      items={materials
        .slice(0, expanded ? maxAmount : initialMaximumDisplay)
        .map(({ wid, materialType }) => ({
          key: wid,
          content: (
            <RecommendedMaterial
              partOfGrid
              wid={wid}
              materialType={materialType}
            />
          )
        }))}
      firstNewItemIndex={initialMaximumDisplay}
      showAll={
        expanded
          ? { kind: "expanded" }
          : canShowMore
            ? {
                kind: "button",
                label: t("buttonText"),
                onClick: handleShowAllMaterials
              }
            : { kind: "hidden" }
      }
    />
  );
};
export default MaterialGrid;
