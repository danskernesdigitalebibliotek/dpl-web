"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { WorkSummary } from "../entities/work"
import { searchWorksQuery } from "../queries/search-works"
import type { searchWorksQueryKey } from "../queries/search-works"

type SearchWorksQueryKey = ReturnType<typeof searchWorksQueryKey>

// select is ours: it is what turns FBI's cached answer into WorkSummaries.
type UseSearchWorksOptions = Omit<
  UseQueryOptions<unknown, Error, WorkSummary[], SearchWorksQueryKey>,
  "queryKey" | "queryFn" | "select"
>

// Module-level so React Query sees the same function on every render and only
// builds new WorkSummaries when the data changes.
const toWorkSummaries = (raw: unknown) => WorkSummary.createFromFbiSearch(raw)

/** One page of the works a CQL search of the library's catalogue finds, in FBI's order. */
export const useSearchWorks = (
  cql: string,
  { offset, limit }: { offset: number; limit: number },
  options?: UseSearchWorksOptions
): UseQueryResult<WorkSummary[], Error> => {
  const config = useServiceLayerConfig()
  return useQuery({
    ...searchWorksQuery(config, cql, offset, limit),
    ...options,
    select: toWorkSummaries,
  })
}
