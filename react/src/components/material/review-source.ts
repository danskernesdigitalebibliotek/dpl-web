import { filterByTypename } from "../../core/utils/helpers/typename";
import { ReviewManifestation } from "../../core/utils/types/entities";

export type ReviewAccessUrl = Extract<
  ReviewManifestation["access"][number],
  { __typename: "AccessUrl" }
>;

/**
 * Where the text of a review is found.
 *
 * - `retriever`: in the Retriever archive.
 * - `external`: on another site, or only at another library.
 * - `librarian`: written by librarians and delivered with the review.
 */
export type ReviewSource =
  | { kind: "retriever"; retrieverId: string; accessUrls: ReviewAccessUrl[] }
  | { kind: "external"; accessUrls: ReviewAccessUrl[] }
  | { kind: "librarian" }
  | { kind: "unknown" };

export const resolveReviewSource = (
  review: ReviewManifestation
): ReviewSource => {
  const [retrieverAccess] = filterByTypename(review.access, "RetrieverService");
  const accessUrls = filterByTypename(review.access, "AccessUrl");
  const interLibraryLoans = filterByTypename(review.access, "InterLibraryLoan");

  if (retrieverAccess) {
    return { kind: "retriever", retrieverId: retrieverAccess.id, accessUrls };
  }
  if (accessUrls.length > 0) {
    return { kind: "external", accessUrls };
  }
  // Only a review with actual content from librarians is shown as theirs.
  if (review.review?.reviewByLibrarians?.length) {
    return { kind: "librarian" };
  }
  // A review that can only be borrowed from another library is external.
  if (interLibraryLoans.length > 0) {
    return { kind: "external", accessUrls };
  }
  return { kind: "unknown" };
};
