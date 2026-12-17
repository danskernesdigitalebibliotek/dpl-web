import React from "react"

import { NodeGoPageFragment } from "@/lib/graphql/generated/dpl-cms/graphql"

import ParagraphGoBookQuiz from "./BookQuizTeaser/BookQuizTeaser"
import ParagraphGoImages from "./Images/Images"
import ParagraphGoMaterialSliderAutomatic from "./MaterialSlider/MaterialSliderAutomatic"
import ParagraphGoMaterialSliderManual from "./MaterialSlider/MaterialSliderManual"
import { ParagraphErrorBoundary } from "./ParagraphErrorBoundary/ParagraphErrorBoundary"
import ParagraphGoLinkbox from "./ParagraphGoLinkbox/ParagraphGoLinkbox"
import ParagraphGoTextBody from "./TextBody/TextBody"
import ParagraphGoVideo from "./Video/Video"
import ParagraphGoVideoBundleAutomatic from "./VideoBundle/VideoBundleAutomatic"
import ParagraphGoVideoBundleManual from "./VideoBundle/VideoBundleManual"
import ParagraphGoVideoBundleVerticalAuto from "./VideoBundleVertical/VideoBundleVerticalAutomatic"
import ParagraphGoVideoBundleVerticalManual from "./VideoBundleVertical/VideoBundleVerticalManual"

function ParagraphResolver({
  paragraphs,
}: {
  paragraphs: NonNullable<NodeGoPageFragment["paragraphs"]>
}) {
  const components = {
    ParagraphGoVideo,
    ParagraphGoLinkbox,
    ParagraphGoMaterialSliderAutomatic,
    ParagraphGoMaterialSliderManual,
    ParagraphGoVideoBundleAutomatic,
    ParagraphGoVideoBundleManual,
    ParagraphGoVideoBundleVerticalAuto,
    ParagraphGoVideoBundleVerticalManual,
    ParagraphGoTextBody,
    ParagraphGoImages,
    ParagraphGoBookQuiz,
  }

  return paragraphs.map((paragraph, index) => {
    const type = paragraph?.__typename
    if (!type) {
      return null
    }

    const DynamicComponentType = components[type as keyof typeof components] || null
    if (DynamicComponentType === null) return null

    return (
      <ParagraphErrorBoundary key={index}>
        {/* @ts-ignore TODO: figure out how to type dynamically imported components */}
        <DynamicComponentType {...paragraph} />
      </ParagraphErrorBoundary>
    )
  })
}

export default ParagraphResolver
