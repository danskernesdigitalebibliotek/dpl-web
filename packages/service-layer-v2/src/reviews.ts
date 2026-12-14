import { createFbiClient } from "../fbi/src"
import type { RetrieverArticle } from "./entities/retriever-article"
import type { Review } from "./entities/review"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { ServiceLayerConfig } from "./types"

// Reviews are national records, so both are asked of the national catalogue.

/** The reviews among these records that have something to show. */
export const getReviews = (config: ServiceLayerConfig, pids: string[]): Promise<Review[]> =>
  createFbiClient(resolveFbiConfig(config, "fbiGlobal")).getReviews(pids)

/** A Retriever article, or why the user may not read it. */
export const getRetrieverArticle = (
  config: ServiceLayerConfig,
  id: string
): Promise<RetrieverArticle> =>
  createFbiClient(resolveFbiConfig(config, "fbiGlobal")).getRetrieverArticle(id)
