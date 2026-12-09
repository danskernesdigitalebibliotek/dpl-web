"use client"

import { useWindowSize } from "@uidotdev/usehooks"
import "keen-slider/keen-slider.min.css"
import { useKeenSlider } from "keen-slider/react"
import React, { useEffect, useState } from "react"

import { WheelControls, defaultSliderOptions } from "@/components/paragraphs/MaterialSlider/helper"
import { Button } from "@/components/shared/button/Button"
import Icon from "@/components/shared/icon/Icon"
import { WorkCardSkeleton } from "@/components/shared/workCard/WorkCard"
import WorkTeaser from "@/components/shared/workTeaser/WorkTeaser"
import { getWorkTeaserProps } from "@/components/shared/workTeaser/helper"
import { cyKeys } from "@/cypress/support/constants"
import {
  GoMaterialSliderAutomaticFragment as ParagraphGoMaterialSliderAutomatic,
  GoMaterialSliderManualFragment as ParagraphGoMaterialSliderManual,
} from "@/lib/graphql/generated/dpl-cms/graphql"
import { ComplexSearchForWorkTeaserQuery } from "@/lib/graphql/generated/fbi/graphql"

type MaterialSliderProps = {
  works?: ComplexSearchForWorkTeaserQuery["complexSearch"]["works"]
  title:
    | ParagraphGoMaterialSliderAutomatic["titleOptional"]
    | ParagraphGoMaterialSliderManual["titleOptional"]
}

const MaterialSlider = ({ works, title }: MaterialSliderProps) => {
  const [sliderRef, internalSlider] = useKeenSlider(defaultSliderOptions, [WheelControls])
  const [reachedStart, setReachStart] = useState(true)
  const [reachedEnd, setReachEnd] = useState(true)
  const size = useWindowSize()

  useEffect(() => {
    updateSlidePosition()
    internalSlider.current?.on("slideChanged", () => {
      updateSlidePosition()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // If window size or children amount changes, update the slider
  useEffect(() => {
    internalSlider.current?.update()
  }, [size.width, internalSlider])

  const updateSlidePosition = () => {
    setReachStart(internalSlider.current?.track?.details?.rel === 0)
    setReachEnd(
      internalSlider.current?.track?.details?.maxIdx === internalSlider.current?.track?.details?.rel
    )
  }

  const onLeftClick = () => {
    internalSlider.current?.prev()
  }

  const onRightClick = () => {
    internalSlider.current?.next()
  }

  return (
    <div className="bg-background-overlay overflow-hidden" data-cy={cyKeys["material-slider"]}>
      <div className="content-container grid-go">
        <div className="pt-paragraph-spacing col-span-full flex items-center justify-between">
          <h2 className="text-typo-heading-2">{title}</h2>
          <div className="flex flex-row justify-end gap-x-4">
            <Button
              disabled={reachedStart}
              variant="icon"
              ariaLabel="Vis forrige værker"
              onClick={() => onLeftClick()}
              data-cy={cyKeys["material-slider-prev-button"]}>
              <Icon className="h-[24px] w-[24px]" name="arrow-left" />
            </Button>
            <Button
              disabled={reachedEnd}
              variant="icon"
              ariaLabel="Vis næste værker"
              onClick={() => onRightClick()}
              data-cy={cyKeys["material-slider-next-button"]}>
              <Icon className="h-[24px] w-[24px]" name="arrow-right" />
            </Button>
          </div>
        </div>

        <div className="-mx-grid-edge px-grid-edge col-span-full">
          <div className="my-paragraph-spacing">
            <div ref={sliderRef} className={"keen-slider !overflow-visible"}>
              {works &&
                works.map(work => {
                  const { title, creators, url, cover, manifestations } = getWorkTeaserProps(work, {
                    u_navigatedby_go_mat: 1,
                  })
                  return (
                    <WorkTeaser
                      key={work.workId}
                      title={title}
                      creators={creators}
                      url={url}
                      cover={cover}
                      manifestations={manifestations}
                      className="keen-slider__slide outline-accent-foreground
                        focus:outline-offset-2"
                      cardClassName="dark:bg-background-overlay"
                    />
                  )
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const MaterialSliderSkeleton = () => {
  return (
    <div
      className="bg-background-overlay overflow-hidden"
      data-cy={cyKeys["material-slider-skeleton"]}>
      <div className="content-container gap-paragraph-spacing py-paragraph-spacing flex flex-col">
        <div className="flex items-center justify-between">
          <div
            className="text-typo-heading-3 bg-background-skeleton h-11 w-[50%] animate-pulse
              rounded-full"
          />
          <div className="flex gap-x-4">
            <div className="bg-background-skeleton h-[40px] w-[40px] animate-pulse rounded-full" />
            <div className="bg-background-skeleton h-[40px] w-[40px] animate-pulse rounded-full" />
          </div>
        </div>
        <div className="grid-go flex flex-row">
          <div
            className="col-span-full min-w-[calc(90%+6px)] md:min-w-[calc(100%/2-28px)]
              lg:min-w-[calc(100%/3-16px)]">
            <WorkCardSkeleton />
          </div>
          <div
            className="col-span-full block min-w-[calc(90%+6px)] md:min-w-[calc(100%/2-28px)]
              lg:min-w-[calc(100%/3-16px)]">
            <WorkCardSkeleton />
          </div>
          <div
            className="col-span-full hidden w-full md:col-span-2 md:block
              md:min-w-[calc(100%/2-28px)] lg:min-w-[calc(100%/3-16px)]">
            <WorkCardSkeleton />
          </div>
        </div>
      </div>
    </div>
  )
}

export default MaterialSlider
