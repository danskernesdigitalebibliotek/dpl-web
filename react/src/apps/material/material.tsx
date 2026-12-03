import React, { FC } from "react";
import MaterialSkeleton from "../../components/material/MaterialSkeleton";
import { Work } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { useGetWork } from "../../core/utils/useGetWork";
import GlobalMaterialPage from "./GlobalMaterialPage";
import MaterialPage from "./MaterialPage";
import { useMaterialUrlState } from "./useMaterialUrlState";
import { useSelectedManifestations } from "./useSelectedManifestations";

type LoadedMaterialProps = {
  work: Work;
  workType: "local" | "global";
};

/** Reads from the URL which material type of a loaded work to show. */
const LoadedMaterial: FC<LoadedMaterialProps> = ({ work, workType }) => {
  const urlState = useMaterialUrlState();
  const selection = useSelectedManifestations({
    work,
    materialType: urlState.materialType,
    setMaterialType: urlState.setMaterialType
  });

  // A work none of whose manifestations has a material type cannot be shown.
  if (!selection) {
    return null;
  }

  return workType === "local" ? (
    <MaterialPage work={work} selection={selection} urlState={urlState} />
  ) : (
    <GlobalMaterialPage work={work} selection={selection} urlState={urlState} />
  );
};

export type MaterialProps = {
  wid: WorkId;
};

/** The material page app: loads the work and shows its page. */
const Material: FC<MaterialProps> = ({ wid }) => {
  const loadedWork = useGetWork(wid);

  if (loadedWork.status === "loading") {
    return <MaterialSkeleton />;
  }

  if (loadedWork.status === "not-found") {
    return null;
  }

  return (
    <LoadedMaterial work={loadedWork.work} workType={loadedWork.workType} />
  );
};

export default Material;
