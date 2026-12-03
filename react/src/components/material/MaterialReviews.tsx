import React from "react";
import { useGetReviewManifestationsQuery } from "../../core/dbc-gateway/generated/graphql";
import { ReviewManifestation } from "../../core/utils/types/entities";
import { Pid } from "../../core/utils/types/ids";
import ReviewExternal from "./ReviewExternal";
import ReviewRetriever from "./ReviewRetriever";
import ReviewLibrarian from "./ReviewLibrarian";
import ReviewSkeleton from "./ReviewSkeleton";
import { resolveReviewSource } from "./review-source";

export interface MaterialReviewsProps {
  pids: Pid[];
}

export const MaterialReviews: React.FC<MaterialReviewsProps> = ({ pids }) => {
  const { data, isLoading } = useGetReviewManifestationsQuery({
    pid: pids
  });

  if (isLoading) {
    return <ReviewSkeleton />;
  }

  if (!data) {
    return null;
  }

  const { manifestations: reviews } = data;

  return (
    <ul className="reviews" data-cy="material-reviews">
      {reviews.map((fetchedReview) => {
        if (!fetchedReview) {
          return null;
        }
        // The generated type has a plain string where a review has a pid.
        const review = fetchedReview as ReviewManifestation;
        const source = resolveReviewSource(review);

        switch (source.kind) {
          case "retriever":
            return (
              <ReviewRetriever
                key={review.pid}
                review={review}
                retrieverId={source.retrieverId}
                accessUrls={source.accessUrls}
                dataCy="material-reviews-retriever"
              />
            );
          case "external":
            return (
              <ReviewExternal
                key={review.pid}
                review={review}
                accessUrls={source.accessUrls}
                dataCy="material-reviews-external"
              />
            );
          case "librarian":
            return (
              <ReviewLibrarian
                key={review.pid}
                review={review}
                dataCy="material-reviews-librarian"
              />
            );
          case "unknown":
            return null;
        }
      })}
    </ul>
  );
};
