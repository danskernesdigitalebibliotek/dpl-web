import * as React from "react";
import { FC } from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { getFaustIds } from "../../../core/utils/helpers/record";
import { ButtonSize } from "../../../core/utils/types/button";
import { WorkId } from "../../../core/utils/types/ids";
import MaterialButtonsOnline from "./online/MaterialButtonsOnline";
import MaterialButtonsFindOnShelf from "./physical/MaterialButtonsFindOnShelf";
import MaterialButtonsPhysical from "./physical/MaterialButtonsPhysical";
import MaterialButtonReservableFromAnotherLibrary from "./physical/MaterialButtonReservableFromAnotherLibrary";
import useReservableFromAnotherLibrary from "../../../core/utils/useReservableFromAnotherLibrary";
import { MaterialButtonsType } from "./resolveMaterialButtonsType";
import { getMaterialTypeOfRecords } from "../helper";

export interface MaterialButtonsProps {
  type: MaterialButtonsType;
  isSpecificManifestation?: boolean;
  records: readonly WorkRecord[];
  size?: ButtonSize;
  workId: WorkId;
  dataCy?: string;
  materialTitleId?: string;
  isEditionPicker?: boolean;
}

const MaterialButtons: FC<MaterialButtonsProps> = ({
  type,
  isSpecificManifestation = false,
  records,
  size,
  workId,
  dataCy = "material-buttons",
  materialTitleId,
  isEditionPicker = false
}) => {
  const faustIds = getFaustIds(records);
  const { materialIsReservableFromAnotherLibrary } =
    useReservableFromAnotherLibrary(records);

  switch (type.type) {
    case "physical":
      // Reserving from another library is a physical reservation, and it opens
      // the same modal the ordinary reserve button does.
      if (materialIsReservableFromAnotherLibrary) {
        return (
          <MaterialButtonReservableFromAnotherLibrary
            workId={workId}
            size={size}
            manifestationMaterialType={getMaterialTypeOfRecords(records)}
            faustIds={faustIds}
          />
        );
      }

      return (
        <>
          <MaterialButtonsPhysical
            records={records}
            size={size}
            dataCy={`${dataCy}-physical`}
            isSpecificManifestation={isSpecificManifestation}
            isEditionPicker={isEditionPicker}
          />
          {!isEditionPicker && (
            <MaterialButtonsFindOnShelf
              size={size}
              faustIds={faustIds}
              dataCy={`${dataCy}-find-on-shelf`}
              workId={workId}
            />
          )}
        </>
      );

    case "online":
      return (
        <MaterialButtonsOnline
          type={type.online}
          records={records}
          size={size}
          workId={workId}
          dataCy={`${dataCy}-online`}
          ariaLabelledBy={materialTitleId}
          isEditionPicker={isEditionPicker}
        />
      );
  }
};

export default MaterialButtons;
