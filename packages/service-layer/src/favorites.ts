import { createFbiClient } from "../fbi/src"
import { resolveFavoritesClient } from "./internal/resolveFavoritesClient"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { FavoritesList, ServiceLayerConfig } from "./types"

// The most works one FBI request is asked for.
const MAX_PAGE_SIZE = 50

/**
 * The most recently added favorites, at most `limit` of them (and never more
 * than one FBI request holds), described by the catalogue. A work FBI does not
 * know is left out, but still counts in `total`. Fails if either the list or
 * the catalogue does.
 */
export async function getFavorites(
  config: ServiceLayerConfig,
  { limit }: { limit: number }
): Promise<FavoritesList> {
  const ids = await resolveFavoritesClient(config).getIds()
  const page = ids.slice(0, Math.min(Math.max(limit, 0), MAX_PAGE_SIZE))
  const works = await createFbiClient(resolveFbiConfig(config)).getWorksById(page)

  return {
    favorites: page.flatMap((workId, index) => {
      const work = works[index]
      return work ? [{ workId, ...work }] : []
    }),
    total: ids.length,
  }
}

/** Puts the work on the list. Takes the id the list holds, as a Favorite's workId is. */
export async function addFavorite(config: ServiceLayerConfig, workId: string): Promise<void> {
  await resolveFavoritesClient(config).add(workId)
}

/** Takes the work off the list, by the id the list holds. */
export async function removeFavorite(config: ServiceLayerConfig, workId: string): Promise<void> {
  await resolveFavoritesClient(config).remove(workId)
}
