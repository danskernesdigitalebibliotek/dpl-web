import * as React from "react";
import { FC } from "react";
import DescriptionList from "../description-list/description-list";

export type DetailsListData = { label: string; value: string }[];

export type MaterialDetailsListProps = {
  className?: string;
  data: DetailsListData;
  id: string;
};

/** A description list of a material's details. Rows without a value are left out. */
const MaterialDetailsList: FC<MaterialDetailsListProps> = ({
  data,
  className,
  id
}) => {
  const rowsWithValue = data.filter((row) => row.value);
  const listData = rowsWithValue.map(({ label, value }) => ({
    label,
    value: <span>{value}</span>
  }));

  return <DescriptionList id={id} data={listData} classNames={className} />;
};

export default MaterialDetailsList;
