import React, { FC } from "react";
import { convertPostIdToFaustId } from "../../core/utils/helpers/general";
import {
  hasCorrectMaterialType,
  isPeriodical
} from "../../core/utils/helpers/manifestation-access";
import { PreparedMaterialAction } from "../../core/utils/helpers/physical-reservation";
import { Manifestation } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { PatronSession, Residency } from "../../core/utils/usePatronSession";
import MaterialAvailabilityText from "./MaterialAvailabilityText/MaterialAvailabilityText";
import MaterialButtons from "./material-buttons/MaterialButtons";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import { PeriodicalEdition } from "./periodical/helper";
import MaterialPeriodical from "./periodical/MaterialPeriodical";

type MaterialHeaderActionsProps = {
  action: PreparedMaterialAction | { kind: "unavailable" };
  selectedManifestations: Manifestation[];
  allManifestations: Manifestation[];
  selectedPeriodical: PeriodicalEdition | null;
  onSelectPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  materialTitleId: string;
};

const yearbookTypes = [
  ManifestationMaterialType.yearBook,
  ManifestationMaterialType.yearBookOnline
];

/** What a patron can do with the selected material type, in the header. */
const MaterialHeaderActions: FC<MaterialHeaderActionsProps> = ({
  action,
  selectedManifestations,
  allManifestations,
  selectedPeriodical,
  onSelectPeriodical,
  session,
  residency,
  workId,
  materialTitleId
}) => {
  const selectionIsPeriodical = isPeriodical(selectedManifestations);
  const isYearbook = yearbookTypes.some((type) =>
    hasCorrectMaterialType(type, allManifestations)
  );
  // A periodical is reserved by issue, so the totals of the title say nothing.
  const showsAvailabilityText =
    action.kind === "loan-digital" ||
    (action.kind === "reserve-physical" && !selectionIsPeriodical);

  return (
    <>
      {selectionIsPeriodical && (
        <MaterialPeriodical
          faustId={convertPostIdToFaustId(selectedManifestations[0].pid)}
          selectedPeriodical={selectedPeriodical}
          selectPeriodicalHandler={onSelectPeriodical}
          isYearbook={isYearbook}
        />
      )}
      <div className="material-header__button">
        {action.kind === "unavailable" ? (
          <MaterialUnavailableNotice />
        ) : (
          <MaterialButtons
            action={action}
            placement="header"
            session={session}
            residency={residency}
            workId={workId}
            dataCy="material-header-buttons"
            materialTitleId={materialTitleId}
          />
        )}
      </div>
      {action.kind !== "unavailable" && showsAvailabilityText && (
        <MaterialAvailabilityText action={action} />
      )}
    </>
  );
};

export default MaterialHeaderActions;
