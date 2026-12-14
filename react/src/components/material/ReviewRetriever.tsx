import React from "react";
import {
  type Review,
  useRetrieverArticle
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import {
  createUrlHash,
  getCurrentLocation,
  HashPrefix,
  redirectToLoginAndBack
} from "../../core/utils/helpers/url";
import { useText } from "../../core/utils/text";
import { useUrls } from "../../core/utils/url";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import { Button } from "../Buttons/Button";
import ReviewHearts from "./ReviewHearts";
import ReviewMetadata, { getReviewMetadata } from "./ReviewMetadata";

export interface ReviewRetrieverProps {
  review: Extract<Review, { kind: "retriever" }>;
  dataCy?: string;
}

const ReviewRetriever: React.FC<ReviewRetrieverProps> = ({
  review,
  dataCy = "review-retriever"
}) => {
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");

  const { authors, date, publication } = getReviewMetadata(review);
  const { retrieverId, rating, links } = review;
  const { data, error, isLoading } = useRetrieverArticle(retrieverId);

  const onClick = (reviewId: string) => {
    const returnUrl = new URL(getCurrentLocation());
    returnUrl.hash = createUrlHash(HashPrefix.REVIEW, reviewId);
    redirectToLoginAndBack({ authUrl, returnUrl });
  };

  useScrollToLocation([data, isLoading]);

  if (error) {
    return null;
  }
  if (!data) {
    return null;
  }

  const id = createUrlHash(HashPrefix.REVIEW, retrieverId);
  const hearts = rating && (
    <ReviewHearts score={rating.score} outOf={rating.outOf} />
  );

  if (data.kind === "error") {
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
        {hearts}
        <div className="review__headline mb-8">
          {data.error === "BORROWER_NOT_LOGGED_IN" ? (
            <Button
              label={t("loginToSeeReviewText")}
              buttonType="none"
              disabled={false}
              collapsible={false}
              size="xsmall"
              variant="outline"
              onClick={() => {
                onClick(retrieverId);
              }}
            />
          ) : (
            t("cantViewReviewText")
          )}
        </div>
      </li>
    );
  }

  return (
    <li className="review text-small-caption" id={id} data-scroll-target={id}>
      {(authors || date || publication) && (
        <ReviewMetadata
          author={authors}
          date={date}
          publication={publication}
        />
      )}
      {hearts}
      {data.headline && (
        <h3 className="review__headline mb-8">{data.headline}</h3>
      )}
      {/* We consider Retriever to be a trustworthy source & decided not to
      sanitize the text data that we render as HTML. */}
      {data.fullTextHtml && (
        <p
          className="review__body mb-8"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: data.fullTextHtml }}
        />
      )}
      {links[0] && (
        <ReviewMetadata
          author={authors}
          date={date}
          url={new URL(links[0].url)}
        />
      )}
    </li>
  );
};

export default ReviewRetriever;
