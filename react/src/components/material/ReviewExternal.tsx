import React from "react";
import { type Review } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import ReviewMetadata, { getReviewMetadata } from "./ReviewMetadata";
import ReviewHearts from "./ReviewHearts";
import Link from "../atoms/links/Link";
import { createUrlHash, HashPrefix } from "../../core/utils/helpers/url";

export interface ReviewExternalProps {
  review: Extract<Review, { kind: "external" }>;
  dataCy?: string;
}

const ReviewExternal: React.FC<ReviewExternalProps> = ({
  review,
  dataCy = "review-external"
}) => {
  const { authors, date, publication } = getReviewMetadata(review);

  const id = createUrlHash(HashPrefix.REVIEW, review.pid);

  return (
    <li
      className="review text-small-caption"
      id={id}
      data-scroll-target={id}
      data-cy={dataCy}
    >
      {(authors || date || publication) && (
        <ReviewMetadata
          author={authors}
          date={date}
          publication={publication}
        />
      )}
      {review.rating && (
        <ReviewHearts score={review.rating.score} outOf={review.rating.outOf} />
      )}
      {review.links.map(({ url, origin }, index) => {
        return (
          <React.Fragment key={url}>
            <span>{index > 0 ? ", " : ""}</span>
            <Link
              href={new URL(url)}
              className="link-tag text-small-caption mb-8"
            >
              {origin}
            </Link>
          </React.Fragment>
        );
      })}
    </li>
  );
};

export default ReviewExternal;
