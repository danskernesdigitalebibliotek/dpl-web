"use client"

import type { UseMutationResult } from "@tanstack/react-query"

import { removeFavorite } from "../favorites"
import { type FavoritesMutationOptions, useFavoritesMutation } from "./useFavoritesMutation"

export const useRemoveFavorite = (
  options?: FavoritesMutationOptions
): UseMutationResult<void, Error, string> => useFavoritesMutation(removeFavorite, options)
