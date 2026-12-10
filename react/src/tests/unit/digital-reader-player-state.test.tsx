import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type LoanDecision,
  type DigitalLoan,
  type DigitalReservation,
  type DigitalSample,
  useDigitalLoanDecision,
  useDigitalMaterialHolding,
  useDigitalReservations,
  useDigitalSample,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import { isAnonymous } from "../../core/utils/helpers/user";
import { PublizonIdentifier } from "../../core/utils/types/ids";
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
    useDigitalMaterialHolding: vi.fn(),
    useDigitalReservations: vi.fn(),
    useDigitalSample: vi.fn(),
    useServiceLayerConfig: vi.fn()
  })
);

/**
 * What the service layer says about one material, translated into the four
 * states the material page renders from.
 *
 * Biblio splits it across can-loan, the user's loans and their reservations,
 * so the translation is where a mistake is invisible until a user cannot
 * borrow something. Publizon's answers arrive in the same shape; where they
 * differ, the provider is in the data.
 */

vi.mock("../../core/utils/helpers/user", () => ({ isAnonymous: vi.fn() }));
vi.mock("../../core/utils/usePublizonReservationsClosed", () => ({
  default: () => false
}));

const IDENTIFIER = "9788727319346";
const PUBLIZON_ID = publizonIdentifier(IDENTIFIER);
const LOAN_ID = "3f7b1c62-9d4e-4a71-b0c3-1d5a8e2f4b90";
const RESERVATION_ID = "e5b4bbd1-6d63-4a24-9a25-2f0f4e9b1f11";
const OFFER_ID = "9a1c7f30-4d62-4e18-b5a7-2c8e6f0b3d94";

const loan: DigitalLoan = {
  provider: "biblio",
  id: LOAN_ID,
  materialId: IDENTIFIER,
  materialType: "ebook",
  startDate: "2022-10-19T08:15:00.000Z",
  endDate: "2022-11-16T08:15:00.000Z",
  active: true,
  title: "Din for en sommer",
  authors: ["Sherman, L."],
  publisher: "Lindhardt og Ringhof",
  publishDate: "2022-06-18T00:00:00.000Z",
  loanProvider: "selection"
};

const sample: DigitalSample = {
  provider: "biblio",
  format: "epub",
  url: "https://samples.example/9788727319346.epub?signature=abc"
};

const reservation: DigitalReservation = {
  provider: "biblio",
  id: RESERVATION_ID,
  materialId: IDENTIFIER,
  materialType: "ebook",
  createdDate: "2022-10-19T06:32:30.000Z",
  expectedLoanDate: "2022-11-10T06:32:30.000Z"
};

const givenAdapterSays = ({
  status,
  heldLoan,
  reservations = [],
  hasSample = true,
  anonymous = false,
  stillAnswering = false,
  sampleFromPublizon = false
}: {
  status?: LoanDecision["status"];
  // The loan the user holds on the material being rendered, if any. The
  // service layer does the matching, so the hook is handed one loan or none.
  heldLoan?: DigitalLoan;
  reservations?: DigitalReservation[];
  hasSample?: boolean;
  anonymous?: boolean;
  stillAnswering?: boolean;
  sampleFromPublizon?: boolean;
}) => {
  vi.mocked(useServiceLayerConfig).mockReturnValue({
    getDigitalProvider: () => "biblio"
  } as ReturnType<typeof useServiceLayerConfig>);
  vi.mocked(isAnonymous).mockReturnValue(anonymous);
  vi.mocked(useDigitalLoanDecision).mockReturnValue({
    data: status ? { status } : undefined,
    isLoading: stillAnswering
  } as unknown as ReturnType<typeof useDigitalLoanDecision>);
  vi.mocked(useDigitalMaterialHolding).mockReturnValue({
    data: heldLoan ?? null,
    isLoading: false
  } as unknown as ReturnType<typeof useDigitalMaterialHolding>);
  vi.mocked(useDigitalReservations).mockReturnValue({
    data: { reservations },
    isLoading: false
  } as unknown as ReturnType<typeof useDigitalReservations>);
  vi.mocked(useDigitalSample).mockReturnValue({
    data: hasSample
      ? sampleFromPublizon
        ? { provider: "publizon" }
        : sample
      : null,
    isLoading: stillAnswering
  } as unknown as ReturnType<typeof useDigitalSample>);
};

const render = (identifier: PublizonIdentifier = PUBLIZON_ID) =>
  renderHook(() => useReaderPlayer(identifier)).result.current;

describe("useReaderPlayer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("what the user can do with the material", () => {
    it("Offers the loan when the adapter says the material is loanable", () => {
      givenAdapterSays({ status: "loanable" });

      expect(render()).toMatchObject({
        canBeLoaned: true,
        canBeReserved: false
      });
    });

    it.each(["reservable", "wishable"] as const)(
      "Offers the queue when the adapter says the material is %s",
      (status) => {
        givenAdapterSays({ status });

        expect(render()).toMatchObject({
          canBeLoaned: false,
          canBeReserved: true
        });
      }
    );

    it("Offers nothing for an unavailable material", () => {
      givenAdapterSays({ status: "unavailable" });

      expect(render()).toMatchObject({
        canBeLoaned: false,
        canBeReserved: false
      });
    });

    it.each([
      "monthly_limit_exceeded",
      "concurrent_limit_exceeded",
      "lending_blocked",
      "no_valid_credentials"
    ] as const)("Offers nothing when the user is blocked by %s", (status) => {
      // These describe the user rather than the material. Publizon's status 0
      // behaves the same way, so this is inherited rather than chosen.
      givenAdapterSays({ status });

      expect(render()).toMatchObject({
        canBeLoaned: false,
        canBeReserved: false
      });
    });
  });

  describe("what the user already has", () => {
    it("Recognises a loan and hands over the key that opens it", () => {
      givenAdapterSays({ status: "loanable", heldLoan: loan });

      // The Biblio loan id takes the role Publizon's order id plays.
      expect(render()).toMatchObject({
        isAlreadyLoaned: true,
        orderId: LOAN_ID,
        holdingProvider: "serviceLayer"
      });
    });

    it("Opens an old Publizon loan in its own reader after the switch", () => {
      // The key alone cannot say which reader opens it - the two ids are
      // indistinguishable by shape, so the loan's provider routes the button.
      givenAdapterSays({
        status: "loanable",
        heldLoan: { ...loan, provider: "publizon", id: "publizon-order-1" }
      });

      expect(render()).toMatchObject({
        isAlreadyLoaned: true,
        orderId: "publizon-order-1",
        holdingProvider: "publizon"
      });
    });

    // Which loan belongs to this material is the service layer's question -
    // see getDigitalMaterialHolding.
    it("Offers nothing held when the user has no loan on the material", () => {
      givenAdapterSays({ status: "loanable" });

      expect(render()).toMatchObject({
        isAlreadyLoaned: false,
        orderId: null
      });
    });

    it("Counts a reservation without an offer as queued and cancellable", () => {
      givenAdapterSays({ status: "reservable", reservations: [reservation] });

      const state = render();

      expect(state.isAlreadyReserved).toBe(true);
      expect(state.offerId).toBeNull();
      // Cancelling has to target the adapter, which the mapped reservation id
      // is what makes possible.
      expect(state.reservation?.digitalReservationId).toBe(RESERVATION_ID);
    });

    it("Cancels a Publizon reservation through Publizon", () => {
      givenAdapterSays({
        status: "reservable",
        reservations: [{ ...reservation, provider: "publizon", id: IDENTIFIER }]
      });

      const state = render();

      expect(state.isAlreadyReserved).toBe(true);
      // No reservation id of its own is what routes the cancel to Publizon.
      expect(state.reservation).toMatchObject({ identifier: IDENTIFIER });
      expect(state.reservation?.digitalReservationId).toBeNull();
    });

    it("Turns an offered reservation into something the user can borrow", () => {
      givenAdapterSays({
        status: "reservable",
        reservations: [{ ...reservation, offerId: OFFER_ID }]
      });

      const state = render();

      // The offer overrides a "reservable" material: the user is past the
      // queue and can claim it, even though the material itself is not free.
      expect(state.canBeLoaned).toBe(true);
      expect(state.offerId).toBe(OFFER_ID);
      // And there is nothing left to cancel from here.
      expect(state.isAlreadyReserved).toBe(false);
      expect(state.reservation).toBeNull();
    });
  });

  describe("whether a sample can be offered", () => {
    it("Offers a sample when the adapter has one", () => {
      givenAdapterSays({ status: "reservable" });

      // Not an availability question: a reserved-out material still has its
      // excerpt.
      expect(render().sample).toEqual({ kind: "on-page" });
    });

    it("Offers no sample for a material the adapter has none for", () => {
      givenAdapterSays({ status: "loanable", hasSample: false });

      // A loanable material need not have an excerpt, and offering one would
      // open an empty reader or player.
      expect(render().sample).toEqual({ kind: "none" });
    });

    it("Offers a sample to an anonymous visitor", () => {
      // The whole point of sampling through the adapter: it answers samples
      // for a library token, so trying a material takes no login.
      givenAdapterSays({ anonymous: true });

      expect(render().sample).toEqual({ kind: "on-page" });
    });
  });

  it("Plays a Publizon sample in Publizon's own player", () => {
    givenAdapterSays({ status: "loanable", sampleFromPublizon: true });

    expect(render().sample).toEqual({ kind: "in-player-modal" });
  });

  describe("when the user is not signed in", () => {
    it("Offers the loan to an anonymous user so the login guard takes over", () => {
      givenAdapterSays({ status: "unavailable", anonymous: true });

      // Borrowing, holding and queuing all need an end-user token, so nothing
      // is known about the user yet - the same deal Publizon gets. Only the
      // sample is answered for them.
      expect(render()).toMatchObject({
        canBeLoaned: true,
        isAlreadyLoaned: false,
        isLoading: false
      });
    });
  });

  describe("while the adapter is still answering", () => {
    it("Reports loading until the decision is in", () => {
      givenAdapterSays({ stillAnswering: true });

      expect(render().isLoading).toBe(true);
    });
  });
});
