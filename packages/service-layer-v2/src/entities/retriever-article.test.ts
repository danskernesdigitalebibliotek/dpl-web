import { describe, expect, it } from "vitest"

import { RetrieverArticle } from "./retriever-article"

describe("RetrieverArticle.createFromFbi", () => {
  it("reads the article", () => {
    expect(
      RetrieverArticle.createFromFbi({
        retriever: {
          error: null,
          article: { headline: "Fem hjerter", fullTextHtml: "<p>Godt</p>" },
        },
      })
    ).toEqual({
      kind: "article",
      headline: "Fem hjerter",
      subHeadline: null,
      publishingDate: null,
      sourceName: null,
      fullTextHtml: "<p>Godt</p>",
    })
  })

  it("passes Retriever's error on", () => {
    expect(
      RetrieverArticle.createFromFbi({ retriever: { error: "BORROWER_NOT_LOGGED_IN" } })
    ).toEqual({ kind: "error", error: "BORROWER_NOT_LOGGED_IN" })
  })

  it("reads no error and no article as an empty article", () => {
    expect(RetrieverArticle.createFromFbi({ retriever: { error: null, article: null } })).toEqual({
      kind: "article",
      headline: null,
      subHeadline: null,
      publishingDate: null,
      sourceName: null,
      fullTextHtml: null,
    })
  })
})
