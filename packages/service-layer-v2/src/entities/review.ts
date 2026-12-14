import { z } from "zod"

import type {
  FbiReviewFragment,
  GetReviewManifestationsQuery,
} from "../../fbi/src/generated/graphql"
import type { SchemaAccepts } from "./contract"
import { type Pid, PidSchema, list } from "./work-record"

const display = z.object({ display: z.string() }).nullish()

const AccessSchema = z.discriminatedUnion("__typename", [
  z.object({ __typename: z.literal("RetrieverService"), id: z.string() }),
  z.object({ __typename: z.literal("AccessUrl"), url: z.string(), origin: z.string() }),
  z.object({ __typename: z.literal("InterLibraryLoan") }),
])

const isUrl = (url: string) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// zod strips unknown keys, so added FBI fields do not break parsing.
const ReviewManifestationSchema = z.object({
  pid: PidSchema,
  // Optional to the page: the date it shows falls back on it, if there.
  recordCreationDate: z.string().nullish(),
  creators: list(z.object({ display: z.string() })),
  // Kinds of access a review does not use are dropped, not fatal.
  access: list(z.unknown()).transform(all =>
    all.flatMap(access => {
      const parsed = AccessSchema.safeParse(access)
      return parsed.success ? [parsed.data] : []
    })
  ),
  edition: z.object({ publicationYear: display }).nullish(),
  hostPublication: z.object({ title: z.string() }).nullish(),
  dateFirstEdition: display,
  workYear: display,
  review: z
    .object({
      rating: z.string().nullish(),
      reviewByLibrarians: list(
        z
          .object({
            content: z.string().nullish(),
            heading: z.string().nullish(),
            type: z.string().nullish(),
            manifestations: list(
              z.object({ pid: PidSchema, titles: z.object({ main: list(z.string()) }) }).nullable()
            ),
          })
          .nullable()
      ),
    })
    .nullish(),
})

const ReviewsResponseSchema = z.object({
  manifestations: z.array(ReviewManifestationSchema.nullable()),
})

type _FbiReviewContract = SchemaAccepts<typeof ReviewManifestationSchema, FbiReviewFragment>
type _GetReviewManifestationsContract = SchemaAccepts<
  typeof ReviewsResponseSchema,
  GetReviewManifestationsQuery
>

type FbiReview = z.infer<typeof ReviewManifestationSchema>

/** Hearts out of a maximum, from FBI's "4/6". */
export type ReviewRating = { readonly score: number; readonly outOf: number }

export type ReviewLink = { readonly url: string; readonly origin: string }

/** One part of a librarian's assessment, e.g. its description or its evaluation. */
export type LibrarianReview = {
  readonly heading: string | null
  readonly content: string | null
  readonly type: string | null
  /** The records the assessment refers to. */
  readonly manifestations: readonly { readonly pid: Pid; readonly title: string }[]
}

type ReviewCommon = {
  /** The review's own record. */
  readonly pid: Pid
  readonly rating: ReviewRating | null
  /** The reviewers' names; React words them with its own "by" and "and" texts. */
  readonly authors: readonly string[]
  /** Where the review was published, e.g. a newspaper. */
  readonly publication: string | null
  /** When the review was published, as FBI words it. */
  readonly date: string | null
  /** When the record was created (an ISO date) - the date to show when `date` is null. */
  readonly recordCreationDate: string | null
  /** Links to the review, valid urls only. */
  readonly links: readonly ReviewLink[]
}

/**
 * A review of a work: an article to fetch from Retriever, a link to the
 * review elsewhere, or a librarian's assessment.
 */
export type Review = ReviewCommon &
  (
    | { readonly kind: "retriever"; readonly retrieverId: string }
    | { readonly kind: "external" }
    | { readonly kind: "librarian"; readonly librarianReviews: readonly LibrarianReview[] }
  )

const parseRating = (rating: string | null | undefined): ReviewRating | null => {
  const match = /^(\d+)\/(\d+)$/.exec(rating?.trim() ?? "")
  if (!match) return null
  const [score, outOf] = [Number(match[1]), Number(match[2])]
  return score <= outOf ? { score, outOf } : null
}

const librarianReviews = (review: FbiReview): LibrarianReview[] =>
  (review.review?.reviewByLibrarians ?? []).flatMap(element =>
    element
      ? [
          {
            heading: element.heading ?? null,
            content: element.content ?? null,
            type: element.type ?? null,
            manifestations: element.manifestations.flatMap(manifestation =>
              manifestation
                ? [{ pid: manifestation.pid, title: manifestation.titles.main[0] ?? "" }]
                : []
            ),
          },
        ]
      : []
  )

// The kind decides how the review is shown. A retriever article wins over a
// link, a link over a librarian's text; a record with interlibrary loan only
// and no librarian text is an external review without a link. Anything else
// has nothing to show and is left out.
const toReview = (review: FbiReview): Review | null => {
  const common: ReviewCommon = {
    pid: review.pid,
    rating: parseRating(review.review?.rating),
    authors: review.creators.map(({ display }) => display),
    publication: review.hostPublication?.title || null,
    date:
      review.dateFirstEdition?.display ||
      review.workYear?.display ||
      review.edition?.publicationYear?.display ||
      null,
    recordCreationDate: review.recordCreationDate ?? null,
    links: review.access.flatMap(access =>
      access.__typename === "AccessUrl" && isUrl(access.url)
        ? [{ url: access.url, origin: access.origin }]
        : []
    ),
  }
  const retriever = review.access.find(access => access.__typename === "RetrieverService")
  if (retriever) return { ...common, kind: "retriever", retrieverId: retriever.id }
  if (review.access.some(access => access.__typename === "AccessUrl")) {
    return { ...common, kind: "external" }
  }
  const librarian = librarianReviews(review)
  if (librarian.length > 0) return { ...common, kind: "librarian", librarianReviews: librarian }
  if (review.access.some(access => access.__typename === "InterLibraryLoan")) {
    return { ...common, kind: "external" }
  }
  return null
}

// A union has no class to hang its constructor on, so it lives here.
export const Review = {
  /** FBI's getReviewManifestations answer, in its order; reviews with nothing to show are left out. */
  createFromFbi(fbiResponse: unknown): Review[] {
    return ReviewsResponseSchema.parse(fbiResponse).manifestations.flatMap(manifestation => {
      const review = manifestation && toReview(manifestation)
      return review ? [review] : []
    })
  },
}
