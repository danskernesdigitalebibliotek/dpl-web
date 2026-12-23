"use client"

import { motion } from "framer-motion"
import React from "react"

import { WorkCardSkeleton } from "@/components/shared/workCard/WorkCard"
import WorkTeaserContainer from "@/components/shared/workTeaser/WorkTeaserContainer"
import { BOOKS_PER_ROW } from "@/lib/book-quiz/rank"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

type TBookQuizWorksProps = {
  works: WorkTeaserSearchPageFragment[]
}

// The works come in one after the other when scrolled into view, and leave
// together when removed inside an AnimatePresence.
const BookQuizWorks = ({ works }: TBookQuizWorksProps) => (
  <motion.div
    className="grid-go gap-x-grid-gap-x gap-y-[calc(var(--grid-gap-x)*2)]"
    // The list only sets the pace.
    variants={{
      hidden: {},
      shown: { transition: { staggerChildren: 0.07 } },
      exit: { transition: { staggerChildren: 0.03 } },
    }}
    initial="hidden"
    whileInView="shown"
    exit="exit"
    viewport={{ once: true, amount: 0.15 }}>
    {works.map(work => (
      // Two per row on small screens, BOOKS_PER_ROW on large.
      <motion.div
        key={work.workId}
        className="col-span-3"
        variants={{
          hidden: { opacity: 0, y: 24, scale: 0.94 },
          shown: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { type: "spring", stiffness: 260, damping: 22 },
          },
          exit: { opacity: 0, scale: 0.94, transition: { duration: 0.15 } },
        }}>
        <WorkTeaserContainer work={work} />
      </motion.div>
    ))}
  </motion.div>
)

export const BookQuizWorksSkeleton = () => (
  <div className="grid-go gap-y-[calc(var(--grid-gap-x)*2)]">
    {Array.from({ length: BOOKS_PER_ROW }, (_, index) => (
      <div key={index} className="col-span-3">
        <WorkCardSkeleton />
      </div>
    ))}
  </div>
)

export default BookQuizWorks
