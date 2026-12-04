import React from "react";
import ReviewMetadata from "./ReviewMetadata";
import ReviewHearts from "./ReviewHearts";
import {
  getAuthorNames,
  getPublicationName,
  getReviewRelease
} from "../../core/utils/helpers/general";
import { ReviewManifestation } from "../../core/utils/types/entities";
import Link from "../atoms/links/Link";
import { ReviewAccessUrl } from "./review-source";
import { createUrlHash, HashPrefix } from "../../core/utils/helpers/url";

export interface ReviewExternalProps {
  review: ReviewManifestation;
  accessUrls: ReviewAccessUrl[];
  dataCy?: string;
}

const ReviewExternal: React.FC<ReviewExternalProps> = ({
  review: {
    pid,
    recordCreationDate,
    workYear,
    dateFirstEdition,
    creators,
    review,
    edition,
    hostPublication
  },
  accessUrls,
  dataCy = "review-external"
}) => {
  const date = getReviewRelease(
    dateFirstEdition,
    workYear,
    edition,
    recordCreationDate
  );
  const authors = getAuthorNames(creators);
  const publication = getPublicationName(hostPublication);
  const id = createUrlHash(HashPrefix.REVIEW, pid);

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
      {review?.rating && <ReviewHearts amountOfHearts={review.rating} />}
      {accessUrls.map(({ url, origin }, index) => {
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
