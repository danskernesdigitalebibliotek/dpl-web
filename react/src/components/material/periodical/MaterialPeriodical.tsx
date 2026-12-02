import { isEmpty } from "lodash";
import React, { FC } from "react";
import { useConfig } from "../../../core/utils/config";
import { groupObjectArrayByProperty } from "../../../core/utils/helpers/general";
import { FaustId } from "../../../core/utils/types/ids";
import {
  GroupList,
  makePeriodicalEditionsFromHoldings,
  PeriodicalEdition
} from "./helper";
import MaterialPeriodicalSelect from "./MaterialPeriodicalSelect";
import { useGetHoldings } from "../../../core/utils/useGetHoldings";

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
  const config = useConfig();

  const { data, isLoading, isError } = useGetHoldings({
    faustIds: [faustId],
    config,
    blacklist: "pickup"
  });

  if (isLoading || isError || !data) return null;

  const materialsPeriodical = makePeriodicalEditionsFromHoldings(
    data[0].holdings
  );

  const groupByVolumeYear = groupObjectArrayByProperty(
    materialsPeriodical,
    "volumeYear"
  );

  if (!groupByVolumeYear || isEmpty(groupByVolumeYear)) {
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
