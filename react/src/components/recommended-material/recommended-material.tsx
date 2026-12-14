import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWork } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import ButtonFavourite from "../../components/button-favourite/button-favourite";
import { Cover } from "../../components/cover/cover";
import { creatorsToString } from "../../core/utils/helpers/general";
import { constructMaterialUrl } from "../../core/utils/helpers/url";
import { useText } from "../../core/utils/text";
import { WorkId } from "../../core/utils/types/ids";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { useUrls } from "../../core/utils/url";
import { useEventStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";
import { UIRecommendedMaterial } from "./UIRecommendedMaterial";
import { useAddFavorite } from "../button-favourite/useAddFavorite";
import { getRecordBasedOnType } from "./helper";

export type RecommendedMaterialProps = {
  wid: WorkId;
  materialType?: ManifestationMaterialType;
  partOfGrid?: boolean;
};

const RecommendedMaterialComp: React.FC<RecommendedMaterialProps> = ({
  wid,
  materialType,
  partOfGrid = false
}) => {
  const t = useText();
  const u = useUrls();
  const { track } = useEventStatistics();
  const materialUrl = u("materialUrl");
  const queryClient = useQueryClient();

  const { data: work, isLoading } = useWork(wid);

  const addToListRequest = useAddFavorite({ app: "material", queryClient });

  if (isLoading || !work) {
    return <UIRecommendedMaterial kind="loading" partOfGrid={partOfGrid} />;
  }

  const recordForDisplay = materialType
    ? getRecordBasedOnType(work, materialType)
    : work.bestRepresentation;

  const author = creatorsToString([...work.creators], t);

  // Only add the type to the URL when the work actually has it; otherwise let
  // the work page apply its normal logic. getRecordBasedOnType falls back to
  // the best representation, so a non-matching type means the work lacks it.
  const urlMaterialType =
    materialType && recordForDisplay.materialType === materialType
      ? materialType
      : undefined;
  const materialFullUrl = constructMaterialUrl(
    materialUrl,
    wid,
    urlMaterialType
  );

  // Materials shown in a grid are tracked as their own Mapp event so DDF can
  // compare grid-formidling against other ways of presenting materials.
  const clickStatistics = partOfGrid
    ? statistics.materialGridClick
    : statistics.recommendedMaterial;

  const trackData = () =>
    track("click", {
      id: clickStatistics.id,
      name: clickStatistics.name,
      trackedData: wid
    });

  return (
    <UIRecommendedMaterial
      kind="loaded"
      partOfGrid={partOfGrid}
      title={work.fullTitle}
      subtitle={author}
      href={materialFullUrl}
      trackClick={trackData}
      cover={
        <Cover
          ids={[recordForDisplay.pid]}
          url={materialFullUrl}
          size="large"
          animate
          alt=""
          shadow="medium"
          trackClick={trackData}
        />
      }
      favoriteButton={
        <ButtonFavourite
          title={work.fullTitle}
          id={wid}
          addToListRequest={addToListRequest}
        />
      }
    />
  );
};
export default RecommendedMaterialComp;
