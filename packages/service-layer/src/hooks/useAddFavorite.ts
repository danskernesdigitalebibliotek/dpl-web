"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { addFavorite } from "../favorites"
import { favoritesQueryKeyPrefix } from "../queries/favorites"
import { type IdMutationOptions, useIdMutation } from "./internal"

export const useAddFavorite = (
  options?: IdMutationOptions<void>
): UseMutationResult<void, Error, string> =>
  useIdMutation(addFavorite, options, favoritesQueryKeyPrefix())
