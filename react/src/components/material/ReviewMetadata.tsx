import React from "react";
import { type Review } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import LinkNoStyle from "../atoms/links/LinkNoStyle";
import { useText } from "../../core/utils/text";
import { getAuthorNames } from "../../core/utils/helpers/general";
import { formatShortDate } from "../../core/utils/helpers/date";

// The record's creation date stands in when FBI gives no date of its own.
export const getReviewMetadata = (review: Review) => ({
  authors: getAuthorNames(review.authors.map((display) => ({ display }))),
  date:
    review.date ||
    (review.recordCreationDate
      ? formatShortDate(review.recordCreationDate)
      : null),
  publication: review.publication
});

export interface ReviewMetadataProps {
  author?: string | null;
  date?: string | null;
  publication?: string | null;
  url?: URL;
  isLibrarian?: boolean;
}

const ReviewMetadata: React.FC<ReviewMetadataProps> = ({
  author,
  date,
  publication,
  url,
  isLibrarian
}) => {
  const t = useText();
  const metaDataText = (
    returnAuthor: string | null | undefined,
    returnHost: string | null | undefined,
    returnDate: string | null | undefined,
    isLibrarian: boolean | null | undefined
  ) => {
    const authorText = returnAuthor || "";
    const hostText = returnHost || "";
    const isLibrarianText = isLibrarian ? t("libraryAssessmentText") : "";
    const authorAndHostSeparator =
      authorText && (hostText || isLibrarianText) ? " - " : "";
    const dateText = returnDate ? `, ${returnDate}` : "";

    return `
    ${authorText}${authorAndHostSeparator}${hostText}${isLibrarianText}${dateText}
    `;
  };

  if (url) {
    return (
      <LinkNoStyle url={url} className="link-tag text-small-caption mb-8">
        {metaDataText(author, publication, date, isLibrarian)}
      </LinkNoStyle>
    );
  }

  return (
    <div className="review__meta mb-8">
      {metaDataText(author, publication, date, isLibrarian)}
    </div>
  );
};

export default ReviewMetadata;
