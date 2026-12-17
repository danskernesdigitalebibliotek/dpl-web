import { createFbiClient } from "../fbi/src"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

export const getWork = (config: ServiceLayerConfig, workId: string): Promise<unknown> =>
  createFbiClient(resolveFbiConfig(config)).getWork(workId)

export const searchWorks = (
  config: ServiceLayerConfig,
  cql: string,
  offset: number,
  limit: number
): Promise<unknown> => createFbiClient(resolveFbiConfig(config)).searchWorks(cql, offset, limit)
