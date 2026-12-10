import * as React from "react";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  DigitalLoanableRecord,
  hasAccessType
} from "../../../core/utils/helpers/record";
import { getMaterialTypeOfRecords } from "../helper";
import MaterialAvailabilityTextOnline from "./online/MaterialAvailabilityTextOnline";
import MaterialAvailabilityTextPhysical from "./physical/MaterialAvailabilityTextPhysical";
import useReservableFromAnotherLibrary from "../../../core/utils/useReservableFromAnotherLibrary";
import MaterialAvailabilityTextParagraph from "./generic/MaterialAvailabilityTextParagraph";
import { useText } from "../../../core/utils/text";

interface Props {
  records: readonly WorkRecord[];
  /** The record the header buttons lend, if they lend one. */
  loanableRecord: DigitalLoanableRecord | null;
}

const MaterialAvailabilityText: React.FC<Props> = ({
  records,
  loanableRecord
}) => {
  const t = useText();
  const materialType = getMaterialTypeOfRecords(records);
  const { materialIsReservableFromAnotherLibrary } =
    useReservableFromAnotherLibrary(records);

  if (hasAccessType("PHYSICAL", records)) {
    const pids = records.map(({ pid }) => pid);
    if (materialIsReservableFromAnotherLibrary) {
      return (
        <MaterialAvailabilityTextParagraph>
          {t("reservableFromAnotherLibraryText")}
        </MaterialAvailabilityTextParagraph>
      );
    }
    return <MaterialAvailabilityTextPhysical pids={pids} />;
  }

  if (hasAccessType("ONLINE", records) && materialType) {
    // Text and buttons ask about the same record and share one request.
    // Nothing to lend means no text: the buttons cannot lend it either.
    if (!loanableRecord) {
      return null;
    }
    return (
      <MaterialAvailabilityTextOnline loanableManifestation={loanableRecord} />
    );
  }

  return null;
};

export default MaterialAvailabilityText;
