"use client"

import { type UseMutationOptions, type UseMutationResult, useMutation } from "@tanstack/react-query"

import { useServiceLayerConfig } from "../context/ServiceLayerContext"
import type { SubmitOrderResult } from "../entities/order-result"
import { type SubmitOrderInput, submitOrder } from "../orders"

type UseSubmitOrderOptions = Omit<
  UseMutationOptions<SubmitOrderResult, Error, SubmitOrderInput>,
  "mutationFn"
>

/** Orders a material through interlibrary loan; the result says how FBI took it. */
export const useSubmitOrder = (
  options?: UseSubmitOrderOptions
): UseMutationResult<SubmitOrderResult, Error, SubmitOrderInput> => {
  const config = useServiceLayerConfig()
  return useMutation({ ...options, mutationFn: input => submitOrder(config, input) })
}
