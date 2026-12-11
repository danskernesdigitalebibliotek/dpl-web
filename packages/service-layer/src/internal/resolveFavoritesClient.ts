import { createMaterialListClient } from "../../material-list/src"
import type { ServiceLayerConfig } from "../types"
import { resolveMaterialListConfig } from "./resolveMaterialListConfig"

// What every favorites provider offers. The ids are work ids, newest first.
export type FavoritesClient = {
  getIds: () => Promise<string[]>
  add: (workId: string) => Promise<void>
  remove: (workId: string) => Promise<void>
}

export const resolveFavoritesClient = (config: ServiceLayerConfig): FavoritesClient => {
  switch (config.favoritesProvider ?? "materialList") {
    case "materialList":
      return createMaterialListClient(resolveMaterialListConfig(config))
  }
}
