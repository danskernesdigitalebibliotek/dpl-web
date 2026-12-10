"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { addFavorite } from "../favorites"
import { type FavoritesMutationOptions, useFavoritesMutation } from "./useFavoritesMutation"

export const useAddFavorite = (
  options?: FavoritesMutationOptions
): UseMutationResult<void, Error, string> => useFavoritesMutation(addFavorite, options)
