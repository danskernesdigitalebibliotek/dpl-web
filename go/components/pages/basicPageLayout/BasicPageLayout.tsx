import React from "react"

import BookQuizTeaser from "@/components/paragraphs/BookQuizTeaser/BookQuizTeaser"
import ParagraphResolver from "@/components/paragraphs/ParagraphResolver"
import { NodeGoPage } from "@/lib/graphql/generated/dpl-cms/graphql"

type TBasicPageLayoutProps = {
  pageData: NodeGoPage
  isFrontPage?: boolean
}

function BasicPageLayout({ pageData, isFrontPage = false }: TBasicPageLayoutProps) {
  const { paragraphs } = pageData

  return (
    <div className="gap-y-paragraph-spacing flex w-full flex-col">
      {/* The way into the book quiz, before the paragraphs from the CMS.
          Hardcoded on the front page until it is a paragraph in the CMS. */}
      {isFrontPage && <BookQuizTeaser />}
      {paragraphs && <ParagraphResolver paragraphs={paragraphs} />}
    </div>
  )
}

export default BasicPageLayout
