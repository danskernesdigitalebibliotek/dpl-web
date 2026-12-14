import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, within } from "@testing-library/react";
import MaterialAvailabilityTextOnline from "../../components/material/MaterialAvailabilityText/online/MaterialAvailabilityTextOnline";
import {
  useDigitalLoanDecision,
  useDigitalLoanQuotas
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { ComplexSearchFacetsEnum } from "../../core/dbc-gateway/generated/graphql";
import { publizonIdentifier } from "./__vitest_data__/publizon-identifier";

// Only the hooks under test are stubbed; the rest of the package stays
// real, so pure helpers keep behaving as they do in production.
vi.mock(
  "@danskernesdigitalebibliotek/dpl-service-layer-v2",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("@danskernesdigitalebibliotek/dpl-service-layer-v2")
    >()),
    useDigitalLoanDecision: vi.fn(),
    useDigitalLoanQuotas: vi.fn()
  })
);

/**
 * The quota line under an online material - "you have borrowed X of Y
 * e-books this month".
 *
 * The numbers come from the library's provider through the service layer,
 * which answers Biblio's and Publizon's quotas in the same shape.
 */

const ISBN = "9788727319346";

vi.mock("../../core/utils/text", () => ({
  useText:
    () =>
    (key: string, options?: { placeholders?: Record<string, unknown> }) => {
      const translations: Record<string, string> = {
        onlineLimitMonthEbookInfoText: "You have borrowed @count of @limit",
        onlineLimitMonthAudiobookInfoText:
          "You have borrowed @count of @limit audiobooks",
        onlineLimitMonthAlwaysLoanableLinkText: "See titles outside the quota",
        materialIsIncludedText: "This material is included"
      };
      let result = translations[key] || key;
      if (options?.placeholders) {
        Object.entries(options.placeholders).forEach(([placeholder, value]) => {
          result = result.replace(new RegExp(placeholder, "g"), String(value));
        });
      }
      return result;
    }
}));

vi.mock("../../core/utils/helpers/user", () => ({ isAnonymous: () => false }));
// URLs are read from Redux, which has no provider here.
vi.mock("../../core/utils/url", () => ({
  useUrls: () => () => new URL("https://example.com/advancedsearch")
}));

const quotasAre = (quotas: unknown[] | undefined) =>
  vi.mocked(useDigitalLoanQuotas).mockReturnValue({
    data: quotas
  } as unknown as ReturnType<typeof useDigitalLoanQuotas>);

// How the service layer answers a Publizon library: the concurrent limits
// and counts under both periods.
const publizonSays = (quotas: {
  limit: number;
  borrowed: number;
  costFree?: boolean;
}) => {
  vi.mocked(useDigitalLoanDecision).mockReturnValue({
    data: {
      status: "loanable",
      loanProvider: quotas.costFree ? "selection" : undefined
    },
    isLoading: false
  } as unknown as ReturnType<typeof useDigitalLoanDecision>);
  const both = { ebook: quotas.limit, audiobook: quotas.limit };
  const borrowed = { ebook: quotas.borrowed, audiobook: quotas.borrowed };
  quotasAre([
    {
      splitOnFormat: true,
      maxLoans: both,
      maxConcurrentLoans: both,
      currentConcurrentLoans: borrowed,
      currentMonthlyLoans: borrowed
    }
  ]);
};

const renderText = (opensIn: "reader" | "player" = "reader") =>
  render(
    <MaterialAvailabilityTextOnline
      loanableManifestation={{
        identifier: publizonIdentifier(ISBN),
        opensIn
      }}
    />
  );

describe("MaterialAvailabilityTextOnline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    quotasAre(undefined);
    vi.mocked(useDigitalLoanDecision).mockReturnValue({
      data: undefined,
      isLoading: false
    } as unknown as ReturnType<typeof useDigitalLoanDecision>);
  });

  it("Shows nothing until the licence is known", () => {
    // A cost-free material must not first show the quota it does not draw on.
    publizonSays({ limit: 7, borrowed: 2 });
    vi.mocked(useDigitalLoanDecision).mockReturnValue({
      data: undefined,
      isLoading: true
    } as unknown as ReturnType<typeof useDigitalLoanDecision>);

    expect(renderText().container.textContent).toBe("");
  });

  describe("at a Publizon library", () => {
    it("Shows Publizon's quota", () => {
      publizonSays({ limit: 7, borrowed: 2 });

      expect(renderText().container.textContent).toContain(
        "You have borrowed 2 of 7"
      );
    });

    it("Says the material is included when it is cost free", () => {
      publizonSays({ limit: 7, borrowed: 2, costFree: true });

      expect(renderText().container.textContent).toContain(
        "This material is included"
      );
    });

    it("Leaves out the link to titles outside the quota while there is quota left", () => {
      publizonSays({ limit: 7, borrowed: 6 });

      expect(within(renderText().container).queryByRole("link")).toBeNull();
    });

    it.each([
      { opensIn: "reader" as const, searchedMaterialType: "e-bøger" },
      { opensIn: "player" as const, searchedMaterialType: "lydbøger" }
    ])(
      "Links a spent $opensIn quota to $searchedMaterialType outside the quota",
      ({ opensIn, searchedMaterialType }) => {
        publizonSays({ limit: 7, borrowed: 7 });

        const link = within(renderText(opensIn).container).getByRole("link", {
          name: "See titles outside the quota"
        });
        const url = new URL(link.getAttribute("href") ?? "");

        expect(url.pathname).toBe("/advancedsearch");
        expect(url.searchParams.get("onlyExtraTitles")).toBe("true");
        expect(
          JSON.parse(url.searchParams.get("preSearchFacets") ?? "")
        ).toEqual([
          {
            facetField: ComplexSearchFacetsEnum.Generalmaterialtype,
            selectedValues: [searchedMaterialType]
          }
        ]);
      }
    );
  });

  describe("at a Biblio library", () => {
    const biblioLends = (loanProvider?: string) =>
      vi.mocked(useDigitalLoanDecision).mockReturnValue({
        data: { status: "loanable", loanProvider }
      } as unknown as ReturnType<typeof useDigitalLoanDecision>);

    it("Says the material is included when it is lent as a blue title", () => {
      // "selection" is the licence Danish blue titles answer with - WeDoBooks
      // states those are bought out and draw on no quota.
      biblioLends("selection");

      expect(renderText().container.textContent).toContain(
        "This material is included"
      );
    });

    it.each(["click", "package", "premium", "k-fond", "free"])(
      "Counts a %s loan against the quota rather than calling it included",
      (loanProvider) => {
        // These are ways the library pays, and the loan still uses one of
        // the patron's own. "free" stays among them on purpose: it is not in
        // use, and all WeDoBooks has confirmed is that it will be exempt from
        // the quotas - not that it is free to the patron, which is what this
        // text promises.
        biblioLends(loanProvider);
        vi.mocked(useDigitalLoanQuotas).mockReturnValue({
          data: [
            {
              splitOnFormat: true,
              orgId: "org-1",
              orgName: "Eksempel Biblioteket",
              maxLoans: { ebook: 10, audiobook: 10 },
              maxConcurrentLoans: { ebook: 4, audiobook: 4 },
              currentConcurrentLoans: { ebook: 1, audiobook: 1 },
              currentMonthlyLoans: { ebook: 3, audiobook: 2 }
            }
          ]
        } as unknown as ReturnType<typeof useDigitalLoanQuotas>);

        const text = renderText().container.textContent;

        expect(text).not.toContain("This material is included");
        expect(text).toContain("You have borrowed 3 of 10");
      }
    );

    it("Promises nothing when Biblio picked no provider at all", () => {
      // loan_provider is optional by contract: absent means no licence could
      // be selected, which is not the same as a free one.
      biblioLends(undefined);

      expect(renderText().container.textContent).not.toContain(
        "This material is included"
      );
    });

    it("Shows Biblio's monthly quota", () => {
      vi.mocked(useDigitalLoanQuotas).mockReturnValue({
        data: [
          {
            splitOnFormat: true,
            orgId: "org-1",
            orgName: "Eksempel Biblioteket",
            maxLoans: { ebook: 10, audiobook: 10 },
            maxConcurrentLoans: { ebook: 4, audiobook: 4 },
            // The concurrent counters must NOT be the ones shown here - the
            // text talks about loans "this month".
            currentConcurrentLoans: { ebook: 1, audiobook: 1 },
            currentMonthlyLoans: { ebook: 3, audiobook: 2 }
          }
        ]
      } as unknown as ReturnType<typeof useDigitalLoanQuotas>);
      expect(renderText().container.textContent).toContain(
        "You have borrowed 3 of 10"
      );
    });
  });
});
