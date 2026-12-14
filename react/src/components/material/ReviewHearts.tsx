import React from "react";
import HeartIconFilled from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/basic/icon-heart-filled.svg";
import HeartIconGrey from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/basic/icon-heart-grey.svg";
import { useText } from "../../core/utils/text";

export interface ReviewHeartsProps {
  score: number;
  outOf: number;
}

const ReviewHearts: React.FC<ReviewHeartsProps> = ({ score, outOf }) => {
  const t = useText();
  const filledHeartsArray = Array.from({ length: score }, (_, i) => i + 1);
  const emptyHeartsArray = Array.from(
    { length: outOf - score },
    (_, i) => i + 1
  );
  const ariaLabel = t("ratingIsText", {
    placeholders: {
      "@heartCount": score,
      "@numberOfHeartsPossible": String(outOf)
    }
  });
  return (
    <div className="mb-4" role="figure" aria-label={ariaLabel}>
      {filledHeartsArray.map((_, index) => {
        return (
          <img
            key={index}
            src={HeartIconFilled}
            className="review__heart"
            alt=""
          />
        );
      })}
      {emptyHeartsArray.map((_, index) => {
        return (
          <img
            key={index}
            src={HeartIconGrey}
            className="review__heart"
            alt=""
          />
        );
      })}
    </div>
  );
};

export default ReviewHearts;
