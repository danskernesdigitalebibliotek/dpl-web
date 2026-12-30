"use client"

import React from "react"

import { GoMaterialSliderAutomaticFragment as ParagraphGoMaterialSliderAutomatic } from "@/lib/graphql/generated/dpl-cms/graphql"
import { useComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"
import { useParagraphDataLazyLoading } from "@/lib/helpers/paragraphs"

import MaterialSlider, { MaterialSliderSkeleton } from "./MaterialSlider"

type TMaterialSliderAutomatic = {
  titleOptional: ParagraphGoMaterialSliderAutomatic["titleOptional"]
  cqlSearch: ParagraphGoMaterialSliderAutomatic["cqlSearch"]
  sliderAmountOfMaterials: ParagraphGoMaterialSliderAutomatic["sliderAmountOfMaterials"]
}

const TMaterialSliderAutomatic = ({
  titleOptional,
  cqlSearch,
  sliderAmountOfMaterials,
}: TMaterialSliderAutomatic) => {
  const { paragraphRef, paragraphIsInView } = useParagraphDataLazyLoading()
  const { data, isLoading } = useComplexSearchForWorkTeaserQuery(
    {
      cql: cqlSearch?.value || "",
      offset: 0,
      limit: sliderAmountOfMaterials,
      filters: {},
    },
    { enabled: paragraphIsInView && !!cqlSearch }
  )

  const showSkeleton = isLoading || !paragraphIsInView

  return (
    <div ref={paragraphRef}>
      {showSkeleton && <MaterialSliderSkeleton />}
      {!showSkeleton && <MaterialSlider works={data?.complexSearch.works} title={titleOptional} />}
    </div>
  )
}

export default TMaterialSliderAutomatic
