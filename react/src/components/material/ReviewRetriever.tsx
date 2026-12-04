import React from "react";
import { useGetRetrieverQuery } from "../../core/dbc-gateway/generated/graphql";
import {
  getAuthorNames,
  getPublicationName,
  getReviewRelease
} from "../../core/utils/helpers/general";
import {
  createUrlHash,
  getCurrentLocation,
  HashPrefix,
  isUrlValid,
  redirectToLoginAndBack
} from "../../core/utils/helpers/url";
import { useText } from "../../core/utils/text";
import { ReviewManifestation } from "../../core/utils/types/entities";
import { useUrls } from "../../core/utils/url";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import { Button } from "../Buttons/Button";
import ReviewHearts from "./ReviewHearts";
import ReviewMetadata from "./ReviewMetadata";
import { ReviewAccessUrl } from "./review-source";

export interface ReviewRetrieverProps {
  review: ReviewManifestation;
  retrieverId: string;
  accessUrls: ReviewAccessUrl[];
  dataCy?: string;
}

const ReviewRetriever: React.FC<ReviewRetrieverProps> = ({
  review,
  retrieverId,
  accessUrls,
  dataCy = "review-retriever"
}) => {
  const { data, error, isLoading } = useGetRetrieverQuery({
    id: retrieverId
  });

  useScrollToLocation([data, isLoading]);

  if (error || !data) {
    return null;
  }

  const { retriever } = data;
  const id = createUrlHash(HashPrefix.REVIEW, retrieverId);

  if (retriever.error) {
    return (
      <li
        className="review text-small-caption"
        id={id}
        data-scroll-target={id}
        data-cy={dataCy}
      >
        <ReviewHeader review={review} />
        <div className="review__headline mb-8">
          <ReviewNotShown
            retrieverId={retrieverId}
            needsLogin={retriever.error === "BORROWER_NOT_LOGGED_IN"}
          />
        </div>
      </li>
    );
  }

  const { authors, date } = getReviewCredits(review);
  const [sourceUrl] = accessUrls;

  return (
    <li className="review text-small-caption" id={id} data-scroll-target={id}>
      <ReviewHeader review={review} />
      {retriever.article?.headline && (
        <h3 className="review__headline mb-8">{retriever.article.headline}</h3>
      )}
      {/* We consider Retriever to be a trustworthy source & decided not to
      sanitize the text data that we render as HTML. */}
      {retriever.article?.fullTextHtml && (
        <p
          className="review__body mb-8"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: retriever.article?.fullTextHtml }}
        />
      )}
      {sourceUrl && isUrlValid(sourceUrl.url) && (
        <ReviewMetadata
          author={authors}
          date={date}
          url={new URL(sourceUrl.url)}
        />
      )}
    </li>
  );
};

const getReviewCredits = ({
  recordCreationDate,
  workYear,
  dateFirstEdition,
  creators,
  edition,
  hostPublication
}: ReviewManifestation) => ({
  date: getReviewRelease(
    dateFirstEdition,
    workYear,
    edition,
    recordCreationDate
  ),
  authors: getAuthorNames(creators),
  publication: getPublicationName(hostPublication)
});

type ReviewHeaderProps = Pick<ReviewRetrieverProps, "review">;

/** Who wrote the review, when and where, and the rating it gave. */
const ReviewHeader: React.FC<ReviewHeaderProps> = ({ review }) => {
  const { authors, date, publication } = getReviewCredits(review);

  return (
    <>
      {(authors || date || publication) && (
        <ReviewMetadata
          author={authors}
          date={date}
          publication={publication}
        />
      )}
      {review.review?.rating && (
        <ReviewHearts amountOfHearts={review.review.rating} />
      )}
    </>
  );
};

type ReviewNotShownProps = {
  retrieverId: string;
  needsLogin: boolean;
};

/** Says why the review cannot be read, and offers to log in when that helps. */
const ReviewNotShown: React.FC<ReviewNotShownProps> = ({
  retrieverId,
  needsLogin
}) => {
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");

  if (!needsLogin) {
    return <>{t("cantViewReviewText")}</>;
  }

  const logInAndReturnToReview = () => {
    const returnUrl = new URL(getCurrentLocation());
    returnUrl.hash = createUrlHash(HashPrefix.REVIEW, retrieverId);
    redirectToLoginAndBack({ authUrl, returnUrl });
  };

  return (
    <Button
      label={t("loginToSeeReviewText")}
      buttonType="none"
      disabled={false}
      collapsible={false}
      size="xsmall"
      variant="outline"
      onClick={logInAndReturnToReview}
    />
  );
};

export default ReviewRetriever;
