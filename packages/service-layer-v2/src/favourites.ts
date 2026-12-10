import { createMaterialListClient } from "../material-list/src/client"
import { resolveApiConfig } from "./internal/resolveApiConfig"
import type { ServiceLayerConfig } from "./types"

// Favourites are the patron's default material list; an item is a work id.
const materialList = (config: ServiceLayerConfig) =>
  createMaterialListClient(resolveApiConfig(config, "materialList"))

export const getIsFavourite = (config: ServiceLayerConfig, itemId: string): Promise<boolean> =>
  materialList(config).hasItem(itemId)

export const addFavourite = (config: ServiceLayerConfig, itemId: string): Promise<void> =>
  materialList(config).addItem(itemId)

export const removeFavourite = (config: ServiceLayerConfig, itemId: string): Promise<void> =>
  materialList(config).removeItem(itemId)
