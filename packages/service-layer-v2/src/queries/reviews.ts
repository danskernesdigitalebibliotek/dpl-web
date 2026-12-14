import { queryOptions } from "@tanstack/react-query"

import { getRetrieverArticle, getReviews } from "../reviews"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const reviewsQueryKey = (pids: string[]) => [serviceLayerNamespace, "reviews", pids] as const

export const reviewsQuery = (config: ServiceLayerConfig, pids: string[]) =>
  queryOptions({
    queryKey: reviewsQueryKey(pids),
    queryFn: () => getReviews(config, pids),
  })

export const retrieverArticleQueryKey = (id: string) =>
  [serviceLayerNamespace, "retrieverArticle", id] as const

export const retrieverArticleQuery = (config: ServiceLayerConfig, id: string) =>
  queryOptions({
    queryKey: retrieverArticleQueryKey(id),
    queryFn: () => getRetrieverArticle(config, id),
  })
