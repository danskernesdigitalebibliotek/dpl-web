import clsx from "clsx";
import * as React from "react";
import { useEffect, useState } from "react";
import { WorkId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import MaterialListItem from "../card-item-list/MaterialListItem";
import RecommendedMaterial from "../../apps/recommended-material/RecommendedMaterial";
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

// Deprecated: its tiles read their works with FBI's getMaterial. Kept for the
// material-grid apps (automatic, link-automatic, manual); the material page
// uses MaterialGrid (./MaterialGrid), whose tiles read service-layer-v2. Remove
// once those apps move to MaterialGrid.
const MaterialGridDeprecated: React.FC<MaterialGridProps> = ({
  materials,
  title,
  description,
  initialMaximumDisplay = defaultIncrement,
  useShowAllButton = false
}) => {
  const t = useText();
  const firstNewItemRef = React.useRef<HTMLLIElement>(null);
  const { track } = useEventStatistics();
  const [expanded, setExpanded] = useState(false);

  // Focus on the first new item when the user clicks the "Show all" button
  useEffect(() => {
    if (expanded) {
      firstNewItemRef.current?.focus();
    }
  }, [expanded]);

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

  const titleClasses = clsx("material-grid__title", {
    "material-grid__title--no-description": !description
  });
  return (
    <div className="material-grid">
      {(title || description) && (
        <div className="material-grid__text-wrapper">
          {title && <h2 className={titleClasses}>{title}</h2>}
          {description && (
            <p className="material-grid__description">{description}</p>
          )}
        </div>
      )}
      <ul className="material-grid__items">
        {materials
          .slice(0, expanded ? maxAmount : initialMaximumDisplay)
          .map((material, index) => {
            const { wid, materialType } = material;
            return (
              <MaterialListItem
                key={wid}
                ref={index === initialMaximumDisplay ? firstNewItemRef : null}
              >
                <RecommendedMaterial
                  partOfGrid
                  wid={wid}
                  materialType={materialType}
                />
              </MaterialListItem>
            );
          })}
      </ul>
      {useShowAllButton &&
        !expanded &&
        materials.length > initialMaximumDisplay && (
          <button
            className="material-grid__show-more btn-primary btn-outline btn-medium"
            data-show-more
            type="button"
            onClick={() => handleShowAllMaterials()}
          >
            {t("buttonText")}
          </button>
        )}
    </div>
  );
};
export default MaterialGridDeprecated;
