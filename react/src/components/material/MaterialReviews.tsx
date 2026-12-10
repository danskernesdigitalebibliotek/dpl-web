import React from "react";
import {
  type Review,
  useReviews
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { Pid } from "../../core/utils/types/ids";
import ReviewExternal from "./ReviewExternal";
import ReviewRetriever from "./ReviewRetriever";
import ReviewLibrarian from "./ReviewLibrarian";
import ReviewSkeleton from "./ReviewSkeleton";

export interface MaterialReviewsProps {
  pids: Pid[];
  dataCy?: string;
}

export const MaterialReviews: React.FC<MaterialReviewsProps> = ({
  pids,
  dataCy = "material-reviews"
}) => {
  const { data: reviews, isLoading } = useReviews(pids);

  if (isLoading) {
    return <ReviewSkeleton />;
  }

  if (!reviews) {
    return null;
  }

  const chooseReview = (review: Review) => {
    switch (review.kind) {
      case "retriever":
        return (
          <ReviewRetriever
            key={review.pid}
            review={review}
            dataCy={`${dataCy}-retriever`}
          />
        );
      case "external":
        return (
          <ReviewExternal
            key={review.pid}
            review={review}
            dataCy={`${dataCy}-external`}
          />
        );
      case "librarian":
        return (
          <ReviewLibrarian
            key={review.pid}
            review={review}
            dataCy={`${dataCy}-librarian`}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ul className="reviews" data-cy={dataCy}>
      {reviews.map(chooseReview)}
    </ul>
  );
};
