import { z } from "zod"

import type {
  FbiRetrieverArticleFragment,
  GetRetrieverQuery,
  RetrieverErrorEnum,
} from "../../fbi/src/generated/graphql"
import type { OpenStringUnion } from "../types"
import type { SchemaAccepts } from "./contract"

const text = z
  .string()
  .nullish()
  .transform(value => value ?? null)

// zod strips unknown keys, so added FBI fields do not break parsing.
const FbiRetrieverArticleSchema = z.object({
  error: z.string().nullish(),
  article: z
    .object({
      headline: text,
      subHeadline: text,
      publishingDate: text,
      sourceName: text,
      fullTextHtml: text,
    })
    .nullish(),
})

const RetrieverResponseSchema = z.object({ retriever: FbiRetrieverArticleSchema })

type _FbiRetrieverArticleContract = SchemaAccepts<
  typeof FbiRetrieverArticleSchema,
  FbiRetrieverArticleFragment
>
type _GetRetrieverContract = SchemaAccepts<typeof RetrieverResponseSchema, GetRetrieverQuery>

/**
 * Why Retriever gave no article. "BORROWER_NOT_LOGGED_IN" means logging in
 * may help; an error FBI adds since is passed through.
 */
export type RetrieverError = OpenStringUnion<RetrieverErrorEnum>

/** An article from Retriever, e.g. a newspaper review, or why there is none. */
export type RetrieverArticle =
  | {
      readonly kind: "article"
      readonly headline: string | null
      readonly subHeadline: string | null
      readonly publishingDate: string | null
      readonly sourceName: string | null
      /** Retriever's own HTML, trusted as is. */
      readonly fullTextHtml: string | null
    }
  | { readonly kind: "error"; readonly error: RetrieverError }

// A union has no class to hang its constructor on, so it lives here.
export const RetrieverArticle = {
  /** FBI's getRetriever answer. */
  createFromFbi(fbiResponse: unknown): RetrieverArticle {
    const { error, article } = RetrieverResponseSchema.parse(fbiResponse).retriever
    if (error) return { kind: "error", error }
    // Neither an error nor an article: an article with nothing in it, which
    // the page shows as the review's details alone, as it always has.
    return {
      kind: "article",
      headline: null,
      subHeadline: null,
      publishingDate: null,
      sourceName: null,
      fullTextHtml: null,
      ...article,
    }
  },
}
