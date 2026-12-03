import * as React from "react";
import { FC } from "react";
import { useText } from "../../core/utils/text";
import { Manifestation, Work } from "../../core/utils/types/entities";
import DescriptionList from "../description-list/description-list";
import { DetailsRowName, getDetailsListData } from "./details-list-rows";

export type MaterialDetailsListProps = {
  className?: string;
  id: string;
  rowNames: DetailsRowName[];
  manifestation: Manifestation;
  /** Needed by the rows that describe the work and not one edition. */
  work?: Work;
};

/**
 * A description list of a material's details. Rows without a value are left
 * out. The rows are built here, so only a list that is shown pays for them.
 */
const MaterialDetailsList: FC<MaterialDetailsListProps> = ({
  className,
  id,
  rowNames,
  manifestation,
  work
}) => {
  const t = useText();
  const rows = getDetailsListData(rowNames, { manifestation, work, t });
  const rowsWithValue = rows.filter((row) => row.value);
  const listData = rowsWithValue.map(({ label, value }) => ({
    label,
    value: <span>{value}</span>
  }));

  return <DescriptionList id={id} data={listData} classNames={className} />;
};

export default MaterialDetailsList;
