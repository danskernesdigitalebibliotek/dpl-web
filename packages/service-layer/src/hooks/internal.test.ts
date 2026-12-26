import { MutationObserver, QueryClient } from "@tanstack/react-query"
import { describe, expect, it, vi } from "vitest"

import type { ServiceLayerConfig } from "../types"
import {
  type IdMutationOptions,
  canUseDigitalLoans,
  gatedQueryOptions,
  idMutationOptions,
} from "./internal"

const config: ServiceLayerConfig = {
  getBaseUrl: () => "https://example",
  getAuthHeader: () => "Bearer abc",
}

describe("canUseDigitalLoans", () => {
  it("follows the digital flag when it is set", () => {
    expect(canUseDigitalLoans({ ...config, canUseDigitalLoans: false })).toBe(false)
    expect(
      canUseDigitalLoans({ ...config, canUseDigitalLoans: true, isPatronAuthenticated: false })
    ).toBe(true)
  })

  it("falls back to the patron flag when the digital one is unset", () => {
    expect(canUseDigitalLoans({ ...config, isPatronAuthenticated: false })).toBe(false)
  })

  it("allows the calls when neither flag is set", () => {
    expect(canUseDigitalLoans(config)).toBe(true)
  })
})

const invalidates = ["serviceLayer", "things"] as const

// Drives the options through react-query's own mutation machinery.
const givenMutation = ({
  mutate = vi.fn(async (_config: ServiceLayerConfig, id: string) => `done:${id}`),
  options,
  keys,
}: {
  mutate?: (config: ServiceLayerConfig, id: string) => Promise<string>
  options?: IdMutationOptions<string>
  keys?: readonly string[]
} = {}) => {
  const queryClient = new QueryClient()
  const invalidate = vi.spyOn(queryClient, "invalidateQueries")
  const observer = new MutationObserver(
    queryClient,
    idMutationOptions(config, queryClient, mutate, options, keys)
  )
  return { observer, invalidate, mutate }
}

describe("idMutationOptions", () => {
  it("runs the operation with the config and the id, and resolves with its result", async () => {
    const { observer, mutate } = givenMutation()

    await expect(observer.mutate("id-1")).resolves.toBe("done:id-1")
    expect(mutate).toHaveBeenCalledWith(config, "id-1")
  })

  it("refetches the given queries after a success", async () => {
    const { observer, invalidate } = givenMutation({ keys: invalidates })

    await observer.mutate("id-1")

    expect(invalidate).toHaveBeenCalledWith({ queryKey: invalidates })
  })

  it("refetches nothing when no queries are given", async () => {
    const { observer, invalidate } = givenMutation()

    await observer.mutate("id-1")

    expect(invalidate).not.toHaveBeenCalled()
  })

  it("refetches nothing when the operation fails", async () => {
    const mutate = vi.fn(async () => {
      throw new Error("failed")
    })
    const { observer, invalidate } = givenMutation({ mutate, keys: invalidates })

    await expect(observer.mutate("id-1")).rejects.toThrow("failed")

    expect(invalidate).not.toHaveBeenCalled()
  })

  it("calls the caller's onSuccess after the refetch instead of replacing it", async () => {
    const order: string[] = []
    const onSuccess = vi.fn(() => {
      order.push("onSuccess")
    })
    const { observer, invalidate } = givenMutation({ options: { onSuccess }, keys: invalidates })
    invalidate.mockImplementation(async () => {
      order.push("invalidate")
    })

    await observer.mutate("id-1")

    expect(order).toEqual(["invalidate", "onSuccess"])
    expect(onSuccess.mock.calls[0].slice(0, 2)).toEqual(["done:id-1", "id-1"])
  })

  it("waits for the refetch to finish before the caller's onSuccess and before settling", async () => {
    let finishRefetch = () => {}
    const onSuccess = vi.fn()
    const { observer, invalidate } = givenMutation({ options: { onSuccess }, keys: invalidates })
    invalidate.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          finishRefetch = resolve
        })
    )

    let settled = false
    const mutation = observer.mutate("id-1").then(() => {
      settled = true
    })
    await vi.waitFor(() => expect(invalidate).toHaveBeenCalled())
    expect(onSuccess).not.toHaveBeenCalled()
    expect(settled).toBe(false)

    finishRefetch()
    await mutation

    expect(onSuccess).toHaveBeenCalled()
    expect(settled).toBe(true)
  })

  it("waits for a promise the caller's onSuccess returns", async () => {
    let release = () => {}
    const onSuccess = vi.fn(
      () =>
        new Promise<void>(resolve => {
          release = resolve
        })
    )
    const { observer } = givenMutation({ options: { onSuccess } })

    let settled = false
    const mutation = observer.mutate("id-1").then(() => {
      settled = true
    })
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalled())
    expect(settled).toBe(false)

    release()
    await mutation

    expect(settled).toBe(true)
  })

  it("passes the caller's other options on", async () => {
    const onError = vi.fn()
    const mutate = vi.fn(async () => {
      throw new Error("failed")
    })
    const { observer } = givenMutation({ mutate, options: { onError } })

    await expect(observer.mutate("id-1")).rejects.toThrow("failed")

    expect(onError).toHaveBeenCalled()
  })
})

describe("gatedQueryOptions", () => {
  const query = () => ({
    queryKey: ["serviceLayer", "things"] as const,
    queryFn: async () => "things",
  })
  const allow = () => true
  const deny = () => false

  it("keeps the query and the caller's options", () => {
    const options = gatedQueryOptions(config, {
      query,
      options: { staleTime: 5 },
      gate: allow,
    })

    expect(options.queryKey).toEqual(["serviceLayer", "things"])
    expect(options.staleTime).toBe(5)
  })

  it("is enabled when the session passes the gate", () => {
    expect(gatedQueryOptions(config, { query, gate: allow }).enabled).toBe(true)
  })

  it("is disabled when the session fails the gate, whatever the caller's enabled says", () => {
    expect(
      gatedQueryOptions(config, { query, options: { enabled: true }, gate: deny }).enabled
    ).toBe(false)
  })

  it("is disabled when the caller disables it", () => {
    expect(
      gatedQueryOptions(config, { query, options: { enabled: false }, gate: allow }).enabled
    ).toBe(false)
  })

  it("is disabled while an input it requires is missing", () => {
    expect(gatedQueryOptions(config, { query, gate: allow, requires: false }).enabled).toBe(false)
  })

  it("hands the gate the config", () => {
    const gate = vi.fn(() => true)

    gatedQueryOptions(config, { query, gate })

    expect(gate).toHaveBeenCalledWith(config)
  })
})
