import { createFbiClient } from "../fbi/src"
import type { Covers } from "./entities/cover"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

export const getCovers = (config: ServiceLayerConfig, pids: string[]): Promise<Covers> =>
  createFbiClient(resolveFbiConfig(config, "fbiDefault")).getCovers(pids)
