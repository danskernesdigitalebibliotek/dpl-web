import React from "react";
import { type Review } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import ReviewMetadata, { getReviewMetadata } from "./ReviewMetadata";
import { createUrlHash, HashPrefix } from "../../core/utils/helpers/url";

export interface ReviewLibrarianProps {
  review: Extract<Review, { kind: "librarian" }>;
  dataCy?: string;
}

const ReviewLibrarian: React.FC<ReviewLibrarianProps> = ({
  review,
  dataCy = "review-librarian"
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
          isLibrarian={true}
        />
      )}
      {review.librarianReviews.map((librarianReview, index) => {
        return (
          <React.Fragment key={index}>
            {librarianReview.heading && (
              <h3 className="review__headline mb-8">
                {librarianReview.heading}
              </h3>
            )}
            {librarianReview.content && (
              <div className="review__body mb-8">{librarianReview.content}</div>
            )}
          </React.Fragment>
        );
      })}
    </li>
  );
};

export default ReviewLibrarian;
