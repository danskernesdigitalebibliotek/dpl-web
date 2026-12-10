"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { Review } from "../entities/review"
import { reviewsQuery } from "../queries/reviews"
import type { reviewsQueryKey } from "../queries/reviews"

type ReviewsQueryKey = ReturnType<typeof reviewsQueryKey>

type UseReviewsOptions = Omit<
  UseQueryOptions<Review[], Error, Review[], ReviewsQueryKey>,
  "queryKey" | "queryFn"
>

/** The reviews among these records that have something to show, in their order. */
export const useReviews = (
  pids: string[],
  options?: UseReviewsOptions
): UseQueryResult<Review[], Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...reviewsQuery(config, pids), ...options })
}
