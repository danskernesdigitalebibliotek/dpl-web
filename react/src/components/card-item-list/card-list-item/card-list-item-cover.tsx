import React from "react";
import {
  CoverDeprecated,
  CoverDeprecatedProps
} from "../../cover/cover-deprecated";

type CardListItemCoverProps = Omit<CoverDeprecatedProps, "animate" | "size">;
const CardListItemCover: React.FC<CardListItemCoverProps> = ({
  ids,
  bestRepresentation,
  alt,
  url,
  tint,
  linkAriaLabelledBy
}) => {
  return (
    <CoverDeprecated
      animate
      ids={ids}
      bestRepresentation={bestRepresentation}
      size="small"
      alt={String(alt)}
      url={url}
      tint={tint}
      linkAriaLabelledBy={linkAriaLabelledBy}
    />
  );
};

export default CardListItemCover;
