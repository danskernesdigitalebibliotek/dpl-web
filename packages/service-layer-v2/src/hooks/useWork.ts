"use client"

import { type UseQueryOptions, type UseQueryResult, useQuery } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import { Work } from "../entities/work"
import { workQuery } from "../queries/work"
import type { workQueryKey } from "../queries/work"
import type { WorkResponse } from "../work"

type WorkQueryKey = ReturnType<typeof workQueryKey>

// select is ours: it is what turns FBI's cached answer into a Work.
type UseWorkOptions = Omit<
  UseQueryOptions<WorkResponse, Error, Work | null, WorkQueryKey>,
  "queryKey" | "queryFn" | "select"
>

// Module-level so React Query sees the same function on every render and only
// builds a new Work when the data changes.
const toWork = ({ catalogue, response }: WorkResponse) => Work.createFromFbi(response, catalogue)

/** The work with this id, or null when FBI knows none. */
export const useWork = (
  workId: string,
  options?: UseWorkOptions
): UseQueryResult<Work | null, Error> => {
  const config = useServiceLayerConfig()
  return useQuery({ ...workQuery(config, workId), ...options, select: toWork })
}
