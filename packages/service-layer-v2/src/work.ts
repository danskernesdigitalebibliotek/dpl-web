import { createFbiClient } from "../fbi/src"
import type { Catalogue } from "./entities/work"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

/** FBI's answer, and the catalogue that gave it. */
export type WorkResponse = { catalogue: Catalogue; response: unknown }

const hasWork = (response: unknown) =>
  typeof response === "object" && response !== null && "work" in response && !!response.work

// A work missing from the library's own catalogue may still be in the national one.
export const getWork = async (
  config: ServiceLayerConfig,
  workId: string
): Promise<WorkResponse> => {
  const local = await createFbiClient(resolveFbiConfig(config)).getWork(workId)
  if (hasWork(local)) return { catalogue: "local", response: local }
  const global = await createFbiClient(resolveFbiConfig(config, "fbiGlobal")).getWork(workId)
  return { catalogue: "global", response: global }
}
