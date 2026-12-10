import React, { useCallback, useState } from "react";
import {
  useGetBestRepresentationPidByIsbnQuery,
  useGetCoversByPidsQuery
} from "../../core/dbc-gateway/generated/graphql";
import { Pid } from "../../core/utils/types/ids";
import { CoverIdType, FbiCoverImageSizeKey, DisplaySize } from "./cover.types";
import {
  createIsbnCql,
  filterNonNullManifestations,
  getCoverDisplaySize,
  getCoverUrl,
  resolveCoverPidValues
} from "./helper";
import { StaticCover } from "./static-cover";

export type CoverDeprecatedProps = {
  animate: boolean;
  size: FbiCoverImageSizeKey;
  displaySize?: DisplaySize;
  tint?: "20" | "40" | "80" | "100" | "120";
  ids: (Pid | string)[];
  // Only its pid is read, so a v2 WorkRecord fits as well as an FBI manifestation.
  bestRepresentation?: { pid: string };
  alt?: string;
  url?: URL;
  idType?: CoverIdType;
  shadow?: "small" | "medium";
  linkAriaLabelledBy?: string;
  trackClick?: () => Promise<unknown>;
};

// Kept for the apps not yet on service-layer-v2 (search, series, loan-, fee-
// and reservation-list, favourites, autosuggest, card lists, recommendation
// …), and for its ISBN mode, which modal-details-header in reservation-list
// uses. The material page uses Cover (./cover), which reads covers through
// service-layer-v2. Remove once the last of these apps has moved to Cover.
export const CoverDeprecated = ({
  url,
  alt,
  size,
  displaySize,
  animate,
  tint,
  ids,
  bestRepresentation,
  idType = "pid",
  shadow,
  linkAriaLabelledBy,
  trackClick
}: CoverDeprecatedProps) => {
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const handleSetImageLoaded = useCallback(() => {
    setImageLoaded(true);
  }, []);
  const isIsbn = idType === "isbn";
  const hasIds = ids && ids.length > 0;

  const { data: isbnData } = useGetBestRepresentationPidByIsbnQuery(
    {
      cql: createIsbnCql(ids),
      offset: 0,
      limit: 1,
      filters: {}
    },

    { enabled: isIsbn && hasIds }
  );

  const resolvedIsbnPid =
    isbnData?.complexSearch?.works?.[0]?.manifestations?.bestRepresentation
      ?.pid;

  const pidsToQuery = resolveCoverPidValues({ idType, ids, resolvedIsbnPid });

  const { data: coverResult } = useGetCoversByPidsQuery(
    { pids: pidsToQuery },
    { enabled: pidsToQuery.length > 0 }
  );

  const coverData = filterNonNullManifestations(coverResult?.manifestations);

  // Convert display size to valid GraphQL key like "xSmall"
  // This ensures we get the right image AND apply the right layout class
  const coverDisplaySize = getCoverDisplaySize({ displaySize, size });

  const coverSrc = getCoverUrl({
    coverData,
    bestRepresentation,
    size: size
  });

  return (
    <StaticCover
      src={coverSrc ?? undefined}
      alt={alt}
      animate={animate}
      tint={tint}
      shadow={shadow}
      displaySize={coverDisplaySize}
      onImageLoaded={handleSetImageLoaded}
      hasImageLoaded={imageLoaded}
      linkProps={{
        url,
        ariaLabelledBy: linkAriaLabelledBy,
        trackClick
      }}
    />
  );
};
