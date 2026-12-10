import { describe, expect, it, vi } from "vitest";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import React, { ReactNode, act } from "react";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import useReservableFromAnotherLibrary from "../../core/utils/useReservableFromAnotherLibrary";
import { recordFromFbi } from "./__vitest_data__/work-record";
import configReducer from "../../core/config.slice";
import { useHoldings } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

const queryClient = new QueryClient();

const store = configureStore({
  reducer: combineReducers({
    config: configReducer
  }),
  preloadedState: {
    config: {
      data: {
        blacklistedAvailabilityBranchesConfig: ""
      }
    }
  }
});

const mockedManifestations = [
  recordFromFbi({
    pid: "870970-basis:27721257",
    catalogueCodes: {
      otherCatalogues: ["OVE123"]
    }
  })
];

const Wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>{children}</Provider>
  </QueryClientProvider>
);

vi.mock(
  "@danskernesdigitalebibliotek/dpl-service-layer-v2",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("@danskernesdigitalebibliotek/dpl-service-layer-v2")
    >()),
    useHoldings: vi.fn()
  })
);

describe("useReservableFromAnotherLibrary", () => {
  it("should return reservable pids from another library", async () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useHoldings.mockReturnValue({
      data: {
        records: [
          {
            recordId: "52643414",
            reservable: false, // This is the key to the test
            reservations: 0,
            branches: []
          }
        ]
      },
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(
      () => useReservableFromAnotherLibrary(mockedManifestations),
      {
        wrapper: Wrapper
      }
    );

    act(() => {
      expect(result.current.reservablePidsFromAnotherLibrary).toEqual([
        "870970-basis:27721257"
      ]);
      expect(result.current.materialIsReservableFromAnotherLibrary).toBe(true);
    });
  });

  it("should return an empty array if useHoldings does return reservable items", async () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useHoldings.mockReturnValue({
      data: {
        records: [
          {
            recordId: "52643414",
            reservable: true, // This is the key to the test
            reservations: 0,
            branches: []
          }
        ]
      },
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(
      () => useReservableFromAnotherLibrary(mockedManifestations),
      {
        wrapper: Wrapper
      }
    );

    act(() => {
      expect(result.current.reservablePidsFromAnotherLibrary).toEqual([]);
      expect(result.current.materialIsReservableFromAnotherLibrary).toBe(false);
    });
  });
});
