import React, { useState } from "react";
import { first } from "lodash";
import Various from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import { useQueryClient } from "@tanstack/react-query";
import {
  convertPostIdsToFaustIds,
  getAllPids,
  getWorkPid,
  materialIsFiction
} from "../../core/utils/helpers/general";
import {
  filterManifestationsByType,
  getMaterialType
} from "../../core/utils/helpers/manifestation-material-type";
import { useText } from "../../core/utils/text";
import { Button } from "../Buttons/Button";
import { Cover } from "../cover/cover";
import ReservationFormListItem from "./ReservationFormListItem";
import {
  AgencyBranch,
  AvailabilityV3,
  ReservationDetailsV2,
  ReservationResponseV2,
  ReservationResultV2
} from "../../core/fbs/model";
import UserListItems from "./UserListItems";
import ReservationSucces from "./ReservationSucces";
import ReservationError from "./ReservationError";
import { reservationModalId } from "../../core/utils/helpers/modal-ids";
import { useGetHoldings } from "../../core/utils/useGetHoldings";
import {
  getLeastReservedOtherManifestation,
  getStockAndReservationCounts,
  Loadable,
  resolvePhysicalReservation
} from "../../core/utils/helpers/physical-reservation";
import { getManifestationTitle } from "../../core/utils/helpers/manifestation-fields";
import {
  getGetHoldingsLogisticsV1QueryKey,
  useAddReservationsV2
} from "../../core/fbs/fbs";
import { Manifestation, Patron, Work } from "../../core/utils/types/entities";
import {
  canSubmitOpenOrderReservation,
  getPreferredBranch,
  constructReservationData,
  getAuthorLine,
  getManifestationsToReserve,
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
import { WorkId } from "../../core/utils/types/ids";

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

type ReservationModalProps = {
  selectedManifestations: Manifestation[];
  selectedPeriodical: PeriodicalEdition | null;
  /** The FBS availability of every edition of the work. */
  physicalAvailability: Loadable<AvailabilityV3[]>;
  patron: Patron | null;
  onSwitchEdition: () => void;
  work: Work;
};

export const ReservationModalBody = ({
  selectedManifestations,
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
  const {
    matchStrings: instantLoanMatchStrings,
    threshold: instantLoanThreshold,
    enabled: instantLoanEnabled
  } = config<InstantLoanConfigType>("instantLoanConfig", {
    transformer: "jsonParse"
  });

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
  const faustIds = convertPostIdsToFaustIds(allPids);
  const { mutate: mutateAddReservations } = useAddReservationsV2();
  const { mutate: mutateOpenOrder } = useOpenOrderMutation();
  const holdings = useGetHoldings({
    faustIds,
    config,
    blacklist: "availability"
  });
  const { track } = useEventStatistics();
  const reservationStatus = toRequestStatus(submission);

  // If we don't have all data for displaying the view render nothing.
  if (!patron || !holdings.data) {
    return null;
  }
  const holdingsData = holdings.data;
  const { stockCount, reservationCount } =
    getStockAndReservationCounts(holdingsData);
  const reservation = resolvePhysicalReservation({
    manifestations: filterManifestationsByType(
      materialType,
      selectedManifestations
    ),
    availability: physicalAvailability,
    holdings
  });
  const materialIsReservableFromAnotherLibrary =
    reservation.kind === "interlibrary";
  const reservablePidsFromAnotherLibrary =
    reservation.kind === "interlibrary" ? reservation.pids : [];
  const manifestationsToReserve = getManifestationsToReserve(
    reservation.kind === "local" ? reservation.reservableManifestations : [],
    !!selectedPeriodical
  );
  const otherManifestationPreferred = getLeastReservedOtherManifestation({
    manifestations: work.manifestations.all,
    availabilityRecords: physicalAvailability.data ?? [],
    currentPids: allPids
  });
  const authorLine = getAuthorLine(first(selectedManifestations), t);
  const interestPeriods = config<Periods>("interestPeriodsConfig", {
    transformer: "jsonParse"
  });
  const interestPeriod =
    selectedInterest || interestPeriods.defaultInterestPeriod.value;

  const userHasEmail = Boolean(patron?.emailAddress);

  const canSubmitFbs =
    manifestationsToReserve?.length && !materialIsReservableFromAnotherLibrary;
  const canSubmitOpenOrder = canSubmitOpenOrderReservation({
    materialIsReservableFromAnotherLibrary,
    patron
  });

  const saveReservation = () => {
    if (canSubmitFbs) {
      setSubmission({ kind: "pending" });
      // Save reservation to FBS.
      mutateAddReservations(
        {
          data: constructReservationData({
            manifestations: manifestationsToReserve,
            selectedBranch,
            expiryDate: getFutureDateString(interestPeriod),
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
            // Because after a successful reservation the holdings (reservations) are updated.
            queryClient.invalidateQueries({
              queryKey: getGetHoldingsLogisticsV1QueryKey({
                recordid: faustIds
              })
            });
          },
          onError: () => {
            setSubmission({ kind: "failed" });
          }
        }
      );
    } else if (canSubmitOpenOrder && patron) {
      setSubmission({ kind: "pending" });
      const { patronId, name, emailAddress, preferredPickupBranch } = patron;
      // Save reservation to open order.
      mutateOpenOrder(
        {
          input: {
            pids: reservablePidsFromAnotherLibrary,
            pickUpBranch: selectedBranch
              ? removePrefixFromBranchId(selectedBranch)
              : removePrefixFromBranchId(preferredPickupBranch),
            expires: getFutureDateStringISO(
              Number(selectedInterest ?? defaultInterestDaysForOpenOrder)
            ),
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
    }
  };

  const manifestation =
    manifestationsToReserve?.[0] || selectedManifestations[0];
  const editionText =
    !materialIsFiction(work) || manifestationsToReserve?.length === 1
      ? manifestation.edition?.summary
      : t("firstAvailableEditionText");

  const instantLoanBranchHoldings = getInstantLoanBranchHoldings(
    holdingsData[0].holdings,
    whitelistBranches,
    instantLoanMatchStrings ?? []
  );

  const instantLoanBranchHoldingsAboveThreshold =
    getInstantLoanBranchHoldingsAboveThreshold(
      instantLoanBranchHoldings,
      instantLoanThreshold
    );

  // Disable submit based on the exact conditions used in saveReservation
  const showsForm =
    submission.kind === "not-submitted" ||
    submission.kind === "pending" ||
    submission.kind === "failed";
  const isSubmitDisabled =
    submission.kind === "pending" || !(canSubmitFbs || canSubmitOpenOrder);

  return (
    <>
      {showsForm && (
        <section className="reservation-modal">
          <header className="reservation-modal-header">
            <Cover ids={[manifestation.pid]} size="medium" animate />
            <div className="reservation-modal-description">
              <div className="reservation-modal-tag">{materialType}</div>
              <h2 className="text-header-h2 mt-22 mb-8">
                {getManifestationTitle(manifestation)}
                {selectedPeriodical && ` ${selectedPeriodical.displayText}`}
              </h2>
              {authorLine && (
                <p className="text-body-medium-regular">{authorLine}</p>
              )}
            </div>
          </header>
          <div>
            <div className="reservation-modal-submit">
              <MaterialAvailabilityTextParagraph>
                {materialIsReservableFromAnotherLibrary ? (
                  userHasEmail ? (
                    t("reservableFromAnotherLibraryExtraInfoText")
                  ) : (
                    t("reservableFromAnotherLibraryMissingEmailText")
                  )
                ) : (
                  <StockAndReservationInfo
                    stockCount={stockCount}
                    reservationCount={reservationCount}
                  />
                )}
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
              {instantLoanEnabled &&
                instantLoanBranchHoldingsAboveThreshold.length > 0 && (
                  <InstantLoan
                    manifestation={manifestation}
                    instantLoanBranchHoldings={
                      instantLoanBranchHoldingsAboveThreshold
                    }
                  />
                )}
              <ReservationFormListItem
                icon={Various}
                title={t("editionText")}
                text={selectedPeriodical?.displayText || editionText || ""}
                isPossibleToChangeReservationDetails
                changeHandler={onSwitchEdition}
                buttonAriaLabel={t("editionSwitchButtonChangeText")}
              />
              {!materialIsFiction(work) && otherManifestationPreferred && (
                <PromoBar
                  classNames="px-35"
                  sticky
                  type="info"
                  text={t("materialIsAvailableInAnotherEditionText", {
                    placeholders: {
                      "@title": getManifestationTitle(
                        otherManifestationPreferred
                      ),
                      "@authorAndYear":
                        getAuthorLine(otherManifestationPreferred, t) ?? "",
                      "@reservations": otherManifestationPreferred.reservations
                    }
                  })}
                />
              )}
              {patron && (
                <UserListItems
                  whitelistBranches={whitelistBranches}
                  patron={patron}
                  branches={branches}
                  selectedBranch={selectedBranch}
                  selectBranchHandler={setSelectedBranch}
                  selectedInterest={
                    materialIsReservableFromAnotherLibrary &&
                    selectedInterest === null
                      ? Number(defaultInterestDaysForOpenOrder)
                      : selectedInterest
                  }
                  setSelectedInterest={setSelectedInterest}
                  reservationStatus={reservationStatus}
                />
              )}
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
            modalId: reservationModalId(faustIds),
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
