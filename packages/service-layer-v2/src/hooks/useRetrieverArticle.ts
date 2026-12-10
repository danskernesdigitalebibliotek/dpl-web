"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { RetrieverArticle } from "../entities/retriever-article"
import { retrieverArticleQuery } from "../queries/reviews"
import type { retrieverArticleQueryKey } from "../queries/reviews"

type RetrieverArticleQueryKey = ReturnType<typeof retrieverArticleQueryKey>

type UseRetrieverArticleOptions = Omit<
  UseQueryOptions<RetrieverArticle, Error, RetrieverArticle, RetrieverArticleQueryKey>,
  "queryKey" | "queryFn"
>

/** A Retriever article, or why the user may not read it (e.g. not logged in). */
export const useRetrieverArticle = (
  id: string,
  options?: UseRetrieverArticleOptions
): UseQueryResult<RetrieverArticle, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...retrieverArticleQuery(config, id), ...options })
}
