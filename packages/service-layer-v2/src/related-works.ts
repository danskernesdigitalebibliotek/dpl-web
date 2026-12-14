import { createFbiClient } from "../fbi/src"
import type { WorkId } from "./entities/work"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

/** Works FBI recommends from this record, best first. */
export const getRecommendedWorkIds = (
  config: ServiceLayerConfig,
  pid: string,
  limit: number
): Promise<WorkId[]> =>
  createFbiClient(resolveFbiConfig(config, "fbiDefault")).getRecommendedWorkIds(pid, limit)

/** The first works a CQL search of the library's catalogue finds. */
export const searchWorkIds = (
  config: ServiceLayerConfig,
  cql: string,
  limit: number
): Promise<WorkId[]> => createFbiClient(resolveFbiConfig(config)).searchWorkIds(cql, limit)
