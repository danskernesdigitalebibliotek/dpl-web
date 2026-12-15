import { createFbiClient } from "../fbi/src"
import { resolveFavoritesClient } from "./internal/resolveFavoritesClient"
import { resolveFbiConfig } from "./internal/resolveFbiConfig"
import type { FavoritesList, ServiceLayerConfig } from "./types"

/**
 * Whether the session may read and change the favorites. Follows
 * `canUseFavorites` on the config, then `isPatronAuthenticated`, and allows
 * everyone when neither is set.
 */
export const canUseFavorites = (config: ServiceLayerConfig): boolean =>
  config.canUseFavorites ?? config.isPatronAuthenticated ?? true

/** The id of every work on the list, newest first. Not described by the catalogue. */
export async function getFavoriteIds(config: ServiceLayerConfig): Promise<string[]> {
  return resolveFavoritesClient(config).getIds()
}

/**
 * The most recently added favorites, at most `limit` of them, described by the
 * catalogue. A work FBI does not know is left out, but still counts in `total`.
 * Fails if the list or the catalogue does, or if `limit` is more than one
 * catalogue request holds.
 */
export async function getFavorites(
  config: ServiceLayerConfig,
  { limit }: { limit: number }
): Promise<FavoritesList> {
  const ids = await getFavoriteIds(config)
  const page = ids.slice(0, Math.max(limit, 0))
  const works = await createFbiClient(resolveFbiConfig(config)).getWorksById(page)

  return {
    favorites: page.flatMap(workId => {
      const details = works.get(workId)
      return details ? [{ workId, ...details }] : []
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
