"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { removeFavorite } from "../favorites"
import { favoritesQueryKeyPrefix } from "../queries/favorites"
import { type IdMutationOptions, useIdMutation } from "./internal"

export const useRemoveFavorite = (
  options?: IdMutationOptions<void>
): UseMutationResult<void, Error, string> =>
  useIdMutation(removeFavorite, options, favoritesQueryKeyPrefix())
