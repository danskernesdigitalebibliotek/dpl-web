import { renderHook } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  beforeAll,
  describe,
  expect,
  it,
  vi
} from "vitest";
import { act } from "react";
import { PublizonIdentifier } from "../../core/utils/types/ids";
import { publizonIdentifier } from "./__vitest_data__/publizon-identifier";
import usePhysicalAvailabilityData from "../../components/availability-label/usePhysicalAvailabilityDataDeprecated";
import { useGetAvailabilityV3 } from "../../core/fbs/fbs";
import { ManifestationMaterialType } from "../../core/utils/types/material-type";
import { useConfig } from "../../core/utils/config";
import useOnlineAvailabilityData from "../../components/availability-label/useOnlineAvailabilityData";
import {
  type DigitalProvider,
  useDigitalLoanDecision,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";

vi.mock("../../core/fbs/fbs", () => ({
  useGetAvailabilityV3: vi.fn()
}));
vi.mock("../../core/utils/config", () => ({
  useConfig: vi.fn()
}));
// Only the query is stubbed: which provider answers, and by what rule, is
// the package's to decide and test.
vi.mock(
  "@danskernesdigitalebibliotek/dpl-service-layer-v2",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("@danskernesdigitalebibliotek/dpl-service-layer-v2")
    >()),
    useDigitalLoanDecision: vi.fn(),
    useServiceLayerConfig: vi.fn()
  })
);

describe("usePhysicalAvailability tests", () => {
  beforeAll(() => {
    // Make sure that the config hook returns an array with an empty string.
    // In that way we do not have any blacklisted branches (they are not needed for the test).
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useConfig.mockReturnValue(() => [""]);
  });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("Test that if one material is a book and is available, the hook returns that the material is available", () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useGetAvailabilityV3.mockReturnValue({
      data: [
        {
          recordId: "24859451",
          reservable: true,
          available: true,
          reservations: 0
        },
        {
          recordId: "24859450",
          reservable: true,
          available: false,
          reservations: 0
        }
      ],
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(() =>
      usePhysicalAvailabilityData({
        enabled: true,
        faustIds: ["24859452"],
        manifestText: "bog"
      })
    );

    act(() => {
      expect(result.current).toEqual({
        isLoading: false,
        isAvailable: true
      });
    });
  });

  it("Test that if the material is a book amd no material is available the hook returns that it is unavailable", async () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useGetAvailabilityV3.mockReturnValue({
      data: [
        {
          recordId: "24859451",
          reservable: true,
          available: false,
          reservations: 0
        },
        {
          recordId: "24859450",
          reservable: true,
          available: false,
          reservations: 0
        }
      ],
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(() =>
      usePhysicalAvailabilityData({
        enabled: true,
        faustIds: ["24859452"],
        manifestText: "bog"
      })
    );

    act(() => {
      expect(result.current).toEqual({
        isLoading: false,
        isAvailable: false
      });
    });
  });

  it("Test that if the material is an article it will always be available even though the remote service tells otherwise", () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useGetAvailabilityV3.mockReturnValue({
      data: [
        {
          recordId: "24859451",
          reservable: true,
          available: false,
          reservations: 0
        },
        {
          recordId: "24859450",
          reservable: true,
          available: false,
          reservations: 0
        }
      ],
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(() =>
      usePhysicalAvailabilityData({
        enabled: true,
        faustIds: ["24859452"],
        manifestText: ManifestationMaterialType.article
      })
    );

    act(() => {
      expect(result.current).toEqual({
        isLoading: false,
        isAvailable: true
      });
    });
  });

  it("Test that if the material is an article it will always be available even though the remote service tells otherwise", () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useGetAvailabilityV3.mockReturnValue({
      data: [
        {
          recordId: "24859451",
          reservable: true,
          available: false,
          reservations: 0
        },
        {
          recordId: "24859450",
          reservable: true,
          available: false,
          reservations: 0
        }
      ],
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(() =>
      usePhysicalAvailabilityData({
        enabled: true,
        faustIds: ["24859452"],
        manifestText: ManifestationMaterialType.article
      })
    );

    act(() => {
      expect(result.current).toEqual({
        isLoading: false,
        isAvailable: true
      });
    });
  });

  it("Test that if the hook is not enabled it should return null statuses", () => {
    // Typescript does not understand our mocked hook.
    // So we gracefully ignore the error :).
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore-next-line
    useGetAvailabilityV3.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false
    });

    const { result } = renderHook(() =>
      usePhysicalAvailabilityData({
        enabled: false,
        faustIds: ["24859452"],
        manifestText: ManifestationMaterialType.article
      })
    );

    act(() => {
      expect(result.current).toEqual({
        isLoading: null,
        isAvailable: null
      });
    });
  });
});

describe("useOnlineAvailabilityData tests", () => {
  const mockedLoanDecision = vi.mocked(useDigitalLoanDecision);

  const MATERIAL_ID = "9788794564076";
  const PUBLIZON_ID = publizonIdentifier(MATERIAL_ID);

  const givenTheProviderAnswers = (
    answer: Partial<ReturnType<typeof useDigitalLoanDecision>>
  ) =>
    mockedLoanDecision.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      ...answer
    } as unknown as ReturnType<typeof useDigitalLoanDecision>);

  const givenTheLibraryLendsThrough = (provider: DigitalProvider) =>
    vi.mocked(useServiceLayerConfig).mockReturnValue({
      getDigitalProvider: () => provider
    } as ReturnType<typeof useServiceLayerConfig>);

  const render = (
    identifier: PublizonIdentifier | null = PUBLIZON_ID,
    enabled = true
  ) =>
    renderHook(() => useOnlineAvailabilityData({ enabled, identifier })).result
      .current;

  beforeEach(() => {
    // Without this, a "was it called with X" assertion can match a call from
    // an earlier test in this block.
    vi.clearAllMocks();
    givenTheProviderAnswers({});
    givenTheLibraryLendsThrough("biblio");
  });

  it("Returns null statuses when the hook is not enabled", () => {
    expect(render(PUBLIZON_ID, false)).toEqual({
      isLoading: null,
      isAvailable: null
    });
    expect(mockedLoanDecision).toHaveBeenCalledWith(MATERIAL_ID, {
      enabled: false
    });
  });

  it("Asks the library's provider about the material", () => {
    render();

    expect(mockedLoanDecision).toHaveBeenCalledWith(MATERIAL_ID, {
      enabled: true
    });
  });

  it("Hands a material without a digital id to the provider hook as null", () => {
    // The hook keeps a null id off the wire.
    render(null);

    expect(mockedLoanDecision).toHaveBeenCalledWith(null, { enabled: true });
  });

  it.each([true, false])(
    "Lets the provider's decision dictate the availability (%s)",
    (available) => {
      givenTheProviderAnswers({
        data: { status: "loanable", available } as never
      });

      expect(render()).toEqual({ isLoading: false, isAvailable: available });
    }
  );

  it("Shows a material as available while the answer is on its way", () => {
    givenTheProviderAnswers({ isLoading: true });

    expect(render()).toEqual({ isLoading: true, isAvailable: true });
  });

  it("Shows a material nobody is asked about as available", () => {
    // An anonymous visitor at a Biblio library: the patron-scoped query never
    // fires, and the online default applies.
    expect(render().isAvailable).toBe(true);
  });

  it("Counts a decision Biblio failed to give as unavailable", () => {
    givenTheProviderAnswers({ isError: true });

    expect(render().isAvailable).toBe(false);
  });

  it("Leaves a material available when Publizon failed to answer", () => {
    // What the label has always done for a Publizon library.
    givenTheLibraryLendsThrough("publizon");
    givenTheProviderAnswers({ isError: true });

    expect(render().isAvailable).toBe(true);
  });
});
