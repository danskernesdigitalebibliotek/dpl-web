import React from "react";
import MaterialSkeleton from "../../components/material/MaterialSkeleton";
import { WorkId } from "../../core/utils/types/ids";
import { useGetWork } from "../../core/utils/useGetWork";
import MaterialPage from "./MaterialPage";

export interface MaterialProps {
  wid: WorkId;
}

const Material: React.FC<MaterialProps> = ({ wid }) => {
  const loadedWork = useGetWork(wid);

  if (loadedWork.status === "loading") {
    return <MaterialSkeleton />;
  }

  if (loadedWork.status === "not-found") {
    return null;
  }

  return <MaterialPage work={loadedWork.work} workType={loadedWork.workType} />;
};

export default Material;
