import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type DigitalProvider,
  type LoanDecisionStatus,
  useDigitalLoanDecision,
  useDigitalMaterialHolding,
  useDigitalReservations,
  useDigitalSample,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import useCanCancelReservation from "../../core/utils/useCanCancelReservation";
import usePublizonReservationsClosed from "../../core/utils/usePublizonReservationsClosed";
import { isAnonymous } from "../../core/utils/helpers/user";
import { ReservationType } from "../../core/utils/types/reservation-type";
import { publizonIdentifier } from "./__vitest_data__/publizon-identifier";

/**
 * TEMPORARY: the Publizon reservation queue standing still while Biblio
 * migrates it.
 *
 * Getting this wrong is expensive in both directions: a reservation made or
 * cancelled after the queue has been copied is simply lost, while freezing
 * more than the queue would stop a library from lending at all. So the tests
 * pin both halves - what the freeze closes, and what it must leave alone.
 */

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
vi.mock("../../core/utils/helpers/user", () => ({ isAnonymous: vi.fn() }));
vi.mock("../../core/utils/usePublizonReservationsClosed", () => ({
  default: vi.fn()
}));

const IDENTIFIER = "9788727319346";
const RESERVATION_ID = "e5b4bbd1-6d63-4a24-9a25-2f0f4e9b1f11";

const givenTheQueueIsFrozen = (frozen: boolean) =>
  vi.mocked(usePublizonReservationsClosed).mockReturnValue(frozen);

// The reservation decision needs Publizon's answer as well as the flag.
const given = ({
  frozen,
  status,
  provider = "publizon",
  anonymous = false
}: {
  frozen: boolean;
  status: LoanDecisionStatus;
  provider?: DigitalProvider;
  anonymous?: boolean;
}) => {
  givenTheQueueIsFrozen(frozen);
  vi.mocked(isAnonymous).mockReturnValue(anonymous);
  vi.mocked(useServiceLayerConfig).mockReturnValue({
    getDigitalProvider: () => provider
  } as ReturnType<typeof useServiceLayerConfig>);
  vi.mocked(useDigitalLoanDecision).mockReturnValue({
    data: { status },
    isLoading: false
  } as never);
  vi.mocked(useDigitalMaterialHolding).mockReturnValue({
    data: null,
    isLoading: false
  } as never);
  vi.mocked(useDigitalReservations).mockReturnValue({
    data: { reservations: [] },
    isLoading: false
  } as never);
  vi.mocked(useDigitalSample).mockReturnValue({ data: null } as never);
};

const renderState = () =>
  renderHook(() => useReaderPlayer(publizonIdentifier(IDENTIFIER))).result
    .current;

const publizonReservation: ReservationType = { identifier: IDENTIFIER };
const biblioReservation: ReservationType = {
  identifier: IDENTIFIER,
  digitalReservationId: RESERVATION_ID
};
const physicalReservation: ReservationType = {
  faust: "12345678",
  reservationIds: [1234]
};

describe("The Publizon reservation freeze", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("making a reservation", () => {
    it("Refuses a reservation Publizon would have taken, and says why", () => {
      given({ frozen: true, status: "reservable" });

      expect(renderState()).toMatchObject({
        canBeReserved: false,
        publizonReservationsClosed: true
      });
    });

    it("Takes the reservation as usual outside the freeze", () => {
      given({ frozen: false, status: "reservable" });

      expect(renderState()).toMatchObject({
        canBeReserved: true,
        publizonReservationsClosed: false
      });
    });

    it("Keeps lending an available material during the freeze", () => {
      // Only the queue is being migrated. A library that cannot lend either
      // has been shut down rather than frozen. publizonReservationsClosed stays false
      // too: no reservation was on offer to refuse, so there is nothing to
      // explain.
      given({ frozen: true, status: "loanable" });

      expect(renderState()).toMatchObject({
        canBeLoaned: true,
        publizonReservationsClosed: false
      });
    });

    it("Still refuses an anonymous visitor the reservation, and says why", () => {
      // Publizon answers a visitor too, and the refusal must come before the
      // loan the login guard would otherwise take over.
      given({ frozen: true, status: "reservable", anonymous: true });

      expect(renderState()).toMatchObject({
        canBeReserved: false,
        publizonReservationsClosed: true
      });
    });

    it("Leaves Biblio's queue open", () => {
      given({ frozen: true, status: "reservable", provider: "biblio" });

      expect(renderState()).toMatchObject({
        canBeReserved: true,
        publizonReservationsClosed: false
      });
    });
  });

  describe("cancelling a reservation", () => {
    const renderCanCancel = () =>
      renderHook(() => useCanCancelReservation()).result.current;

    it("Holds on to the Publizon reservations being migrated", () => {
      givenTheQueueIsFrozen(true);

      expect(renderCanCancel()(publizonReservation)).toBe(false);
    });

    it("Leaves the reservations Biblio holds alone", () => {
      // Biblio's own queue is what the freeze exists to fill, so nothing about
      // it stands still.
      givenTheQueueIsFrozen(true);

      expect(renderCanCancel()(biblioReservation)).toBe(true);
    });

    it("Leaves physical reservations alone", () => {
      givenTheQueueIsFrozen(true);

      expect(renderCanCancel()(physicalReservation)).toBe(true);
    });

    it("Cancels as usual outside the freeze", () => {
      givenTheQueueIsFrozen(false);

      expect(renderCanCancel()(publizonReservation)).toBe(true);
    });
  });
});
