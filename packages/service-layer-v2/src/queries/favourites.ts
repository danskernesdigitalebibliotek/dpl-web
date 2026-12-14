import { queryOptions } from "@tanstack/react-query"

import { getIsFavourite } from "../favourites"
import type { ServiceLayerConfig } from "../types"
import { serviceLayerNamespace } from "./namespace"

export const isFavouriteQueryKey = (itemId: string) =>
  [serviceLayerNamespace, "isFavourite", itemId] as const

export const isFavouriteQuery = (config: ServiceLayerConfig, itemId: string) =>
  queryOptions({
    queryKey: isFavouriteQueryKey(itemId),
    queryFn: () => getIsFavourite(config, itemId),
  })
