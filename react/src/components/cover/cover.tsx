import React, { useCallback, useState } from "react";
import { useCovers } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { Pid } from "../../core/utils/types/ids";
import { FbiCoverImageSizeKey, DisplaySize } from "./cover.types";
import { getCoverDisplaySize, pickCoverUrl } from "./helper";
import { StaticCover } from "./static-cover";

export type CoverProps = {
  animate: boolean;
  size: FbiCoverImageSizeKey;
  displaySize?: DisplaySize;
  tint?: "20" | "40" | "80" | "100" | "120";
  ids: (Pid | string)[];
  // Only its pid is read, so a v2 WorkRecord fits as well as an FBI manifestation.
  bestRepresentation?: { pid: string };
  alt?: string;
  url?: URL;
  shadow?: "small" | "medium";
  linkAriaLabelledBy?: string;
  trackClick?: () => Promise<unknown>;
};

export const Cover = ({
  url,
  alt,
  size,
  displaySize,
  animate,
  tint,
  ids,
  bestRepresentation,
  shadow,
  linkAriaLabelledBy,
  trackClick
}: CoverProps) => {
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const handleSetImageLoaded = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const { data: covers } = useCovers(ids, { enabled: ids.length > 0 });

  const coverSrc = pickCoverUrl({ covers, bestRepresentation, size });

  return (
    <StaticCover
      src={coverSrc ?? undefined}
      alt={alt}
      animate={animate}
      tint={tint}
      shadow={shadow}
      displaySize={getCoverDisplaySize({ displaySize, size })}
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
