"use client"

import { type UseMutationOptions, type UseMutationResult, useMutation } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { PlaceCopyResult } from "../entities/order-result"
import { type PlaceCopyInput, placeCopy } from "../orders"

type UsePlaceCopyOptions = Omit<
  UseMutationOptions<PlaceCopyResult, Error, PlaceCopyInput>,
  "mutationFn"
>

/** Orders a digital copy of an article; the result says how FBI took it. */
export const usePlaceCopy = (
  options?: UsePlaceCopyOptions
): UseMutationResult<PlaceCopyResult, Error, PlaceCopyInput> => {
  const config = useServiceLayerConfig()
  return useMutation({ ...options, mutationFn: input => placeCopy(config, input) })
}
