import React, { useState } from "react";
import Various from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import { useQueryClient } from "@tanstack/react-query";
import {
  getAllPids,
  getWorkPid,
  materialIsFiction
} from "../../core/utils/helpers/general";
import { getMaterialType } from "../../core/utils/helpers/manifestation-material-type";
import { useText } from "../../core/utils/text";
import { Button } from "../Buttons/Button";
import { Cover } from "../cover/cover";
import ReservationFormListItem from "./ReservationFormListItem";
import {
  AgencyBranch,
  AvailabilityV3,
  HoldingsForBibliographicalRecordLogisticsV1,
  HoldingsLogisticsV1,
  ReservationDetailsV2,
  ReservationResponseV2,
  ReservationResultV2
} from "../../core/fbs/model";
import UserListItems from "./UserListItems";
import ReservationSucces from "./ReservationSucces";
import ReservationError from "./ReservationError";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import { Loadable, toLoadable } from "../../core/utils/helpers/loadable";
import { NonEmptyArray } from "../../core/utils/helpers/non-empty-array";
import {
  getLeastReservedOtherManifestation,
  getStockAndReservationCounts,
  ReservationSubmit,
  resolvePhysicalReservation,
  resolveReservationSubmit
} from "../../core/utils/helpers/physical-reservation";
import { getManifestationTitle } from "../../core/utils/helpers/manifestation-fields";
import {
  getGetHoldingsLogisticsV1QueryKey,
  useAddReservationsV2
} from "../../core/fbs/fbs";
import { Manifestation, Patron, Work } from "../../core/utils/types/entities";
import {
  getPreferredBranch,
  constructReservationData,
  getAuthorLine,
  getInstantLoanBranchHoldings,
  getInstantLoanBranchHoldingsAboveThreshold,
  removePrefixFromBranchId,
  translateOpenOrderStatus
} from "./helper";
import { PeriodicalEdition } from "../material/periodical/helper";
import { useConfig } from "../../core/utils/config";
import { useEventStatistics } from "../../core/statistics/useStatistics";
import StockAndReservationInfo from "../material/StockAndReservationInfo";
import MaterialAvailabilityTextParagraph from "../material/MaterialAvailabilityText/generic/MaterialAvailabilityTextParagraph";
import { statistics } from "../../core/statistics/statistics";
import PromoBar from "../promo-bar/PromoBar";
import InstantLoan from "../instant-loan/InstantLoan";
import { excludeBlacklistedBranches } from "../../core/utils/branches";
import { InstantLoanConfigType } from "../../core/utils/types/instant-loan";
import {
  SubmitOrderStatusEnum,
  useOpenOrderMutation,
  useWorkRecommendationsQuery
} from "../../core/dbc-gateway/generated/graphql";
import ModalMessage from "../message/modal-message/ModalMessage";
import configuration, { getConf } from "../../core/configuration";
import { Periods } from "./types";
import { RequestStatus } from "../../core/utils/types/request";
import {
  getFutureDateString,
  getFutureDateStringISO
} from "../../core/utils/helpers/date";
import MaterialGrid from "../material-grid/MaterialGrid";
import { WORK_RECOMMENDATIONS_LIMIT } from "../material-grid-related/helper";
import { FaustId, Pid, WorkId } from "../../core/utils/types/ids";

/**
 * How far the reservation has come.
 *
 * - `reserved`: FBS made the reservation.
 * - `rejected`: FBS answered, but did not make it - e.g. already reserved.
 * - `ordered`: the material was ordered from another library.
 * - `failed`: the request itself failed. The form is shown again.
 */
type ReservationSubmission =
  | { kind: "not-submitted" }
  | { kind: "pending" }
  | { kind: "reserved"; details: ReservationDetailsV2 }
  | { kind: "rejected"; results: ReservationResultV2[] }
  | { kind: "ordered"; status: SubmitOrderStatusEnum }
  | { kind: "failed" };

const toReservationSubmission = ({
  success,
  reservationResults
}: ReservationResponseV2): ReservationSubmission => {
  const details = reservationResults[0]?.reservationDetails;

  return success && details
    ? { kind: "reserved", details }
    : { kind: "rejected", results: reservationResults };
};

// The forms inside the modal follow the reservation by its request status.
const toRequestStatus = (submission: ReservationSubmission): RequestStatus => {
  switch (submission.kind) {
    case "not-submitted":
      return "idle";
    case "pending":
      return "pending";
    case "failed":
      return "error";
    default:
      return "success";
  }
};

type ReservationHeaderProps = {
  /** The manifestation the reservation is presented by. */
  manifestation: Manifestation;
  /** The manifestation whose creators are credited. */
  creditedManifestation: Manifestation;
  materialType: string;
  selectedPeriodical: PeriodicalEdition | null;
};

const ReservationHeader = ({
  manifestation,
  creditedManifestation,
  materialType,
  selectedPeriodical
}: ReservationHeaderProps) => {
  const t = useText();
  const authorLine = getAuthorLine(creditedManifestation, t);

  return (
    <header className="reservation-modal-header">
      <Cover ids={[manifestation.pid]} size="medium" animate />
      <div className="reservation-modal-description">
        <div className="reservation-modal-tag">{materialType}</div>
        <h2 className="text-header-h2 mt-22 mb-8">
          {getManifestationTitle(manifestation)}
          {selectedPeriodical && ` ${selectedPeriodical.displayText}`}
        </h2>
        {authorLine && <p className="text-body-medium-regular">{authorLine}</p>}
      </div>
    </header>
  );
};

type ReservationAvailabilityTextProps = {
  submit: ReservationSubmit;
  holdings: HoldingsForBibliographicalRecordLogisticsV1[];
};

/** What the patron should know about the material before confirming. */
const ReservationAvailabilityText = ({
  submit,
  holdings
}: ReservationAvailabilityTextProps) => {
  const t = useText();

  switch (submit.kind) {
    case "open-order":
      return t("reservableFromAnotherLibraryExtraInfoText");
    case "missing-email":
      return t("reservableFromAnotherLibraryMissingEmailText");
    case "fbs":
    case "not-possible": {
      const { stockCount, reservationCount } =
        getStockAndReservationCounts(holdings);

      return (
        <StockAndReservationInfo
          stockCount={stockCount}
          reservationCount={reservationCount}
        />
      );
    }
  }
};

type InstantLoanOfferProps = {
  manifestation: Manifestation;
  holdings: HoldingsLogisticsV1[];
  whitelistBranches: AgencyBranch[];
};

/** Points to the branches where the material can be picked up right away. */
const InstantLoanOffer = ({
  manifestation,
  holdings,
  whitelistBranches
}: InstantLoanOfferProps) => {
  const config = useConfig();
  const { matchStrings, threshold, enabled } = config<InstantLoanConfigType>(
    "instantLoanConfig",
    { transformer: "jsonParse" }
  );
  const instantLoanBranchHoldings = getInstantLoanBranchHoldings(
    holdings,
    whitelistBranches,
    matchStrings ?? []
  );
  const branchHoldingsAboveThreshold =
    getInstantLoanBranchHoldingsAboveThreshold(
      instantLoanBranchHoldings,
      threshold
    );

  if (!enabled || branchHoldingsAboveThreshold.length === 0) {
    return null;
  }

  return (
    <InstantLoan
      manifestation={manifestation}
      instantLoanBranchHoldings={branchHoldingsAboveThreshold}
    />
  );
};

type OtherEditionPromoProps = {
  work: Work;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  /** The manifestations that are being reserved. */
  currentPids: Pid[];
};

/**
 * Tells that another edition of a nonfiction work has a shorter queue. The
 * editions of fiction are reserved together, so there it would say nothing.
 */
const OtherEditionPromo = ({
  work,
  physicalAvailability,
  currentPids
}: OtherEditionPromoProps) => {
  const t = useText();
  const otherEdition = getLeastReservedOtherManifestation({
    manifestations: work.manifestations.all,
    availabilityRecords:
      physicalAvailability.status === "loaded" ? physicalAvailability.data : [],
    currentPids
  });

  if (materialIsFiction(work) || !otherEdition) {
    return null;
  }

  return (
    <PromoBar
      classNames="px-35"
      sticky
      type="info"
      text={t("materialIsAvailableInAnotherEditionText", {
        placeholders: {
          "@title": getManifestationTitle(otherEdition),
          "@authorAndYear": getAuthorLine(otherEdition, t) ?? "",
          "@reservations": otherEdition.reservations
        }
      })}
    />
  );
};

type ReservationModalProps = {
  modalId: string;
  selectedManifestations: NonEmptyArray<Manifestation>;
  /** The records of the manifestations, as the page asks FBS about them. */
  faustIds: FaustId[];
  selectedPeriodical: PeriodicalEdition | null;
  /** The FBS availability of every edition of the work. */
  physicalAvailability: Loadable<AvailabilityV3[]>;
  patron: Patron;
  onSwitchEdition: () => void;
  work: Work;
};

export const ReservationModalBody = ({
  modalId,
  selectedManifestations,
  faustIds,
  selectedPeriodical,
  physicalAvailability,
  patron,
  onSwitchEdition,
  work
}: ReservationModalProps) => {
  const t = useText();
  const config = useConfig();
  const { defaultInterestDaysForOpenOrder } = getConf(
    "reservation",
    configuration
  );
  const branches = config<AgencyBranch[]>("branchesConfig", {
    transformer: "jsonParse"
  });
  const blacklistBranchesInstantLoan = config(
    "blacklistedInstantLoanBranchesConfig",
    {
      transformer: "stringToArray"
    }
  );
  const blacklistPickupBranches = config("blacklistedPickupBranchesConfig", {
    transformer: "stringToArray"
  });
  const whitelistBranches = excludeBlacklistedBranches(
    branches,
    blacklistBranchesInstantLoan.concat(blacklistPickupBranches)
  );
  const materialType = getMaterialType(selectedManifestations);
  const queryClient = useQueryClient();
  const [submission, setSubmission] = useState<ReservationSubmission>({
    kind: "not-submitted"
  });
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedInterest, setSelectedInterest] = useState<number | null>(null);
  const allPids = getAllPids(selectedManifestations);
  const { mutate: mutateAddReservations } = useAddReservationsV2();
  const { mutate: mutateOpenOrder } = useOpenOrderMutation();
  const holdings = toLoadable(
    useGetHoldings({ faustIds, blacklist: "availability" })
  );
  const { track } = useEventStatistics();
  const reservationStatus = toRequestStatus(submission);

  // Without the holdings there is nothing to show yet.
  if (holdings.status !== "loaded") {
    return null;
  }
  const holdingsData = holdings.data;
  const { stockCount } = getStockAndReservationCounts(holdingsData);
  const reservation = resolvePhysicalReservation({
    manifestations: selectedManifestations,
    availability: physicalAvailability,
    holdings
  });
  const isFromAnotherLibrary = reservation.kind === "interlibrary";
  const submit = resolveReservationSubmit({
    reservation,
    patron,
    isForOneIssue: selectedPeriodical !== null
  });
  const manifestationsToReserve =
    submit.kind === "fbs" ? submit.manifestations : [];
  const interestPeriods = config<Periods>("interestPeriodsConfig", {
    transformer: "jsonParse"
  });
  // An order from another library has its own default interest period.
  const defaultInterestDays = isFromAnotherLibrary
    ? Number(defaultInterestDaysForOpenOrder)
    : Number(interestPeriods.defaultInterestPeriod.value);
  const interestDays = selectedInterest ?? defaultInterestDays;

  const saveToFbs = (manifestations: NonEmptyArray<Manifestation>) => {
    setSubmission({ kind: "pending" });
    mutateAddReservations(
      {
        data: constructReservationData({
          manifestations,
          selectedBranch,
          expiryDate: getFutureDateString(interestDays),
          periodical: selectedPeriodical
        })
      },
      {
        onSuccess: (response) => {
          // Track only if the reservation has been successfully saved.
          track("click", {
            id: statistics.reservation.id,
            name: statistics.reservation.name,
            trackedData: `${work.workId} ${materialType}`
          });
          setSubmission(toReservationSubmission(response));
          // A reservation changes the queue of every holdings answer that
          // covers the record, whichever records it was asked for with.
          queryClient.invalidateQueries({
            queryKey: getGetHoldingsLogisticsV1QueryKey()
          });
        },
        onError: () => {
          setSubmission({ kind: "failed" });
        }
      }
    );
  };

  const saveAsOpenOrder = (pids: NonEmptyArray<Pid>) => {
    setSubmission({ kind: "pending" });
    const { patronId, name, emailAddress, preferredPickupBranch } = patron;
    mutateOpenOrder(
      {
        input: {
          pids,
          pickUpBranch: selectedBranch
            ? removePrefixFromBranchId(selectedBranch)
            : removePrefixFromBranchId(preferredPickupBranch),
          expires: getFutureDateStringISO(interestDays),
          userParameters: {
            userId: patronId.toString(),
            userName: name,
            userMail: emailAddress
          }
        }
      },
      {
        onSuccess: (response) => {
          const status = response.submitOrder?.status;
          setSubmission(
            status ? { kind: "ordered", status } : { kind: "failed" }
          );
        },
        onError: () => {
          setSubmission({ kind: "failed" });
        }
      }
    );
  };

  const saveReservation = () => {
    switch (submit.kind) {
      case "fbs":
        return saveToFbs(submit.manifestations);
      case "open-order":
        return saveAsOpenOrder(submit.pids);
      case "missing-email":
      case "not-possible":
        return undefined;
    }
  };

  const manifestation = manifestationsToReserve[0] ?? selectedManifestations[0];
  const editionText =
    !materialIsFiction(work) || manifestationsToReserve.length === 1
      ? manifestation.edition?.summary
      : t("firstAvailableEditionText");

  const showsForm =
    submission.kind === "not-submitted" ||
    submission.kind === "pending" ||
    submission.kind === "failed";
  const canSubmit = submit.kind === "fbs" || submit.kind === "open-order";
  const isSubmitDisabled = submission.kind === "pending" || !canSubmit;

  return (
    <>
      {showsForm && (
        <section className="reservation-modal">
          <ReservationHeader
            manifestation={manifestation}
            creditedManifestation={selectedManifestations[0]}
            materialType={materialType}
            selectedPeriodical={selectedPeriodical}
          />
          <div>
            <div className="reservation-modal-submit">
              <MaterialAvailabilityTextParagraph>
                <ReservationAvailabilityText
                  submit={submit}
                  holdings={holdingsData}
                />
              </MaterialAvailabilityTextParagraph>
              <Button
                dataCy="reservation-modal-submit-button"
                label={t("approveReservationText")}
                buttonType="none"
                variant="filled"
                disabled={isSubmitDisabled}
                collapsible={false}
                size="small"
                onClick={saveReservation}
              />
            </div>
            <div className="reservation-modal-list">
              <InstantLoanOffer
                manifestation={manifestation}
                holdings={holdingsData[0].holdings}
                whitelistBranches={whitelistBranches}
              />
              <ReservationFormListItem
                icon={Various}
                title={t("editionText")}
                text={selectedPeriodical?.displayText || editionText || ""}
                isPossibleToChangeReservationDetails
                changeHandler={onSwitchEdition}
                buttonAriaLabel={t("editionSwitchButtonChangeText")}
              />
              <OtherEditionPromo
                work={work}
                physicalAvailability={physicalAvailability}
                currentPids={allPids}
              />
              <UserListItems
                whitelistBranches={whitelistBranches}
                patron={patron}
                branches={branches}
                selectedBranch={selectedBranch}
                selectBranchHandler={setSelectedBranch}
                interestDays={interestDays}
                setSelectedInterest={setSelectedInterest}
                reservationStatus={reservationStatus}
              />
            </div>
          </div>
        </section>
      )}
      {submission.kind === "ordered" && (
        <ModalMessage
          title={t("openOrderResponseTitleText")}
          subTitle={manifestation.titles.main[0]}
          ctaButton={{
            text: t("okButtonText"),
            modalId,
            dataCy: "reservation-success-close-button"
          }}
        >
          <p
            data-cy="open-oprder-response-status-text"
            className="text-body-medium-regular pt-24"
          >
            {translateOpenOrderStatus(submission.status, t)}
          </p>
        </ModalMessage>
      )}
      {submission.kind === "reserved" && (
        <ReservationSucces
          title={getManifestationTitle(manifestation)}
          preferredPickupBranch={getPreferredBranch(
            submission.details.pickupBranch,
            branches
          )}
          holdings={stockCount}
          numberInQueue={submission.details.numberInQueue}
          recommendations={<Recommendations work={work} />}
        />
      )}
      {submission.kind === "rejected" && (
        <ReservationError
          reservationResults={submission.results}
          onDismiss={() => setSubmission({ kind: "not-submitted" })}
        />
      )}
    </>
  );
};

const Recommendations = (props: { work: Work }) => {
  const t = useText();
  const pid = getWorkPid(props.work);

  // Asked for like the related materials on the page, so the two share an
  // answer. Only the first few are shown here.
  const { data: recommendationData } = useWorkRecommendationsQuery(
    { pid, limit: WORK_RECOMMENDATIONS_LIMIT },
    { enabled: !!pid }
  );

  const recommendations = recommendationData?.recommend.result ?? [];
  const shownRecommendations = recommendations.slice(0, 4);
  const workIds = shownRecommendations.map(
    (recommendation) => recommendation.work.workId
  );

  const materialProps = workIds.map((workId) => ({
    wid: workId as WorkId
  }));

  return (
    <div className="reservation-success__recommendations">
      <h3 className="reservation-success__recommendations-title">
        {t("reservationRecommendationsTitleText")}
      </h3>
      <MaterialGrid initialMaximumDisplay={4} materials={materialProps} />
    </div>
  );
};
