import { isEmpty } from "lodash";
import React, { FC } from "react";
import { useHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { groupObjectArrayByProperty } from "../../../core/utils/helpers/general";
import { FaustId } from "../../../core/utils/types/ids";
import {
  GroupList,
  makePeriodicalEditionsFromHoldings,
  PeriodicalEdition
} from "./helper";
import MaterialPeriodicalSelect from "./MaterialPeriodicalSelect";
import { useExcludedBranches } from "../../../core/utils/helpers/excluded-branches";

export interface MaterialPeriodicalProps {
  faustId: FaustId;
  selectedPeriodical: PeriodicalEdition | null;
  selectPeriodicalHandler: (selectedPeriodical: PeriodicalEdition) => void;
  isYearbook?: boolean;
}

const MaterialPeriodical: FC<MaterialPeriodicalProps> = ({
  faustId,
  selectedPeriodical,
  selectPeriodicalHandler,
  isYearbook = false
}) => {
  const { data, isLoading, isError } = useHoldings(
    [faustId],
    useExcludedBranches("pickup")
  );

  if (isLoading || isError || !data) return null;

  // This make a array of all periodical editions
  const materialsPeriodical = makePeriodicalEditionsFromHoldings(
    data.get(faustId)?.branches ?? []
  );

  const groupByVolumeYear = groupObjectArrayByProperty(
    materialsPeriodical,
    "volumeYear"
  );

  if (
    !groupByVolumeYear ||
    !selectPeriodicalHandler ||
    isEmpty(groupByVolumeYear)
  ) {
    return null;
  }

  return (
    <MaterialPeriodicalSelect
      groupList={groupByVolumeYear as GroupList}
      selectedPeriodical={selectedPeriodical}
      selectPeriodicalHandler={selectPeriodicalHandler}
      isReleasedYearly={isYearbook}
    />
  );
};
export default MaterialPeriodical;
