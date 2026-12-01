import React, { useState } from "react";
import { getMaterialType } from "../../core/utils/helpers/general";
import { useText } from "../../core/utils/text";
import { Cover } from "../cover/cover";
import { getAuthorLine } from "./helper";
import ModalMessage from "../message/modal-message/ModalMessage";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import { RequestStatus } from "../../core/utils/types/request";
import MaterialAvailabilityTextOnline from "../material/MaterialAvailabilityText/online/MaterialAvailabilityTextOnline";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import OnlineInternalModalUserListItems from "./OnlineInternalModalUserListItems";
import MaterialButtonsOnlineInternal from "../material/material-buttons/online/MaterialButtonsOnlineInternal";
import { onlineInternalModalId } from "../../apps/material/helper";
import { ApiResult, CreateLoanResult } from "../../core/publizon/model";
import { formatDate } from "../../core/utils/helpers/date";
import { getPublizonErrorStatusText } from "../../core/utils/helpers/publizon";
import { WorkId } from "../../core/utils/types/ids";
import { DigitalLoanableManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

type OnlineInternalModalBodyProps = {
  loanableManifestation: DigitalLoanableManifestation;
  workId: WorkId;
};

const OnlineInternalModalBody = ({
  loanableManifestation,
  workId
}: OnlineInternalModalBodyProps) => {
  const [loanStatus, setloanStatus] = useState<RequestStatus>("idle");
  const [reservationStatus, setReservationStatus] =
    useState<RequestStatus>("idle");
  const [loanResponse, setLoanResponse] = useState<CreateLoanResult | null>(
    null
  );
  const [reservationOrLoanErrorResponse, setReservationOrLoanErrorResponse] =
    useState<ApiResult | null>(null);

  const { manifestation } = loanableManifestation;

  if (loanStatus === "success") {
    return (
      <LoanSuccess
        loanResponse={loanResponse}
        workId={workId}
        loanableManifestation={loanableManifestation}
      />
    );
  }

  if (reservationStatus === "success") {
    return <ReservationSuccess title={manifestation.titles.main[0]} />;
  }

  if (reservationStatus === "error" || loanStatus === "error") {
    return (
      <LoanOrReservationError
        errorResponse={reservationOrLoanErrorResponse}
        loanableManifestation={loanableManifestation}
      />
    );
  }

  if (reservationStatus === "idle" || loanStatus === "idle") {
    return (
      <LoanOrReserve
        loanableManifestation={loanableManifestation}
        reservationStatus={reservationStatus}
        workId={workId}
        setError={setReservationOrLoanErrorResponse}
        setLoanResponse={setLoanResponse}
        setLoanStatus={setloanStatus}
        setReservationStatus={setReservationStatus}
      />
    );
  }

  return null;
};

export default OnlineInternalModalBody;

/**
 * Displays the "ready" state for making a loan or reservation
 */
const LoanOrReserve = (props: {
  workId: WorkId;
  loanableManifestation: DigitalLoanableManifestation;
  setLoanStatus: (status: RequestStatus) => void;
  setReservationStatus: (status: RequestStatus) => void;
  setLoanResponse: (response: CreateLoanResult | null) => void;
  setError: (error: ApiResult) => void;
  reservationStatus: RequestStatus;
}) => {
  const t = useText();
  const { data: userData } = usePatronData();

  const {
    loanableManifestation,
    workId,
    setLoanStatus,
    setReservationStatus,
    setLoanResponse,
    setError,
    reservationStatus
  } = props;

  const { canBeReserved } = useReaderPlayer(loanableManifestation.identifier);

  const { manifestation } = loanableManifestation;
  const manifestationType = getMaterialType([manifestation]);
  const authorLine = getAuthorLine(manifestation, t);

  return (
    <section className="reservation-modal">
      <header className="reservation-modal-header">
        <Cover ids={[manifestation.pid]} size="medium" animate />
        <div className="reservation-modal-description">
          <div className="reservation-modal-tag">{manifestationType}</div>
          <h2 className="text-header-h2 mt-22 mb-8">
            {manifestation.titles.main}
          </h2>
          {authorLine && (
            <p className="text-body-medium-regular">{authorLine}</p>
          )}
        </div>
      </header>

      <div>
        <div className="reservation-modal-submit">
          <MaterialAvailabilityTextOnline
            loanableManifestation={loanableManifestation}
          />
          <MaterialButtonsOnlineInternal
            workId={workId}
            openModal={false}
            loanableManifestation={loanableManifestation}
            setReservationStatus={setReservationStatus}
            setLoanStatus={setLoanStatus}
            setLoanResponse={setLoanResponse}
            setReservationOrLoanErrorResponse={setError}
          />
        </div>
        {canBeReserved && (
          <>
            <div className="reservation-modal-list">
              {userData?.patron && (
                <OnlineInternalModalUserListItems
                  patron={userData.patron}
                  reservationStatus={reservationStatus}
                />
              )}
            </div>
            <p className="mt-16 text-small-caption">
              {t("onlineInternalModalEnsureNotificationText")}
            </p>
          </>
        )}
      </div>
    </section>
  );
};

/**
 * Displays the success state for a digital loan
 */
const LoanSuccess = (props: {
  workId: WorkId;
  loanResponse: CreateLoanResult | null;
  loanableManifestation: DigitalLoanableManifestation;
}) => {
  const { workId, loanResponse, loanableManifestation } = props;

  const t = useText();
  const title = loanableManifestation.manifestation.titles.main[0];

  return (
    <ModalMessage
      title={t("onlineInternalResponseLoanedTitleText")}
      subTitle={t("onlineInternalResponseLoanedSubtitleText", {
        placeholders: { "@title": title }
      })}
    >
      {/* Accepting an offer answers with the loan id only, so the
            expiration date is not always known - the loan succeeded either
            way, and the sentence about the date is simply left out. */}
      {loanResponse?.expirationDateUtc && (
        <p
          data-cy="open-oprder-response-status-text"
          className="text-body-medium-regular pt-24 mb-24"
        >
          {t("onlineInternalSuccessLoanedText", {
            placeholders: {
              "@expirationDate": formatDate(loanResponse.expirationDateUtc)
            }
          })}
        </p>
      )}
      <MaterialButtonsOnlineInternal
        openModal={false}
        loanableManifestation={loanableManifestation}
        workId={workId}
      />
    </ModalMessage>
  );
};

/**
 * Displays the success state for a digital reservation
 */
const ReservationSuccess = (props: { title: string }) => {
  const t = useText();

  return (
    <ModalMessage
      title={t("onlineInternalResponseReservedTitleText")}
      subTitle={t("onlineInternalResponseReservedSubtitleText", {
        placeholders: { "@title": props.title }
      })}
      ctaButton={{
        text: t("okButtonText"),
        closeAllModals: true,
        dataCy: "online-internal-close-button"
      }}
    >
      <p
        data-cy="open-oprder-response-status-text"
        className="text-body-medium-regular pt-24"
      >
        {t("onlineInternalSuccessReservedText")}
      </p>
      <p
        data-cy="open-oprder-response-status-text"
        className="text-body-medium-regular pt-24"
      >
        {t("onlineInternalSuccessManualBorrowingNoticeText")}
      </p>
    </ModalMessage>
  );
};

/**
 * Shows the error state if a loan or reservation failed
 */
const LoanOrReservationError = (props: {
  loanableManifestation: DigitalLoanableManifestation;
  errorResponse: ApiResult | null;
}) => {
  const t = useText();

  const { loanableManifestation, errorResponse } = props;
  const title = loanableManifestation.manifestation.titles.main[0];

  return (
    <ModalMessage
      title={t("onlineInternalResponseErrorTitleText")}
      subTitle={t("onlineInternalResponseErrorSubtitleText", {
        placeholders: { "@title": title }
      })}
      ctaButton={{
        text: t("tryAginButtonText"),
        modalId: onlineInternalModalId(loanableManifestation),
        dataCy: "online-internal-close-button"
      }}
    >
      <p
        data-cy="open-oprder-response-status-text"
        className="text-body-medium-regular pt-24"
      >
        {errorResponse ? (
          <>{getPublizonErrorStatusText(errorResponse, t)}</>
        ) : (
          <>{t("onlineInternalErrorsText")}</>
        )}
      </p>
    </ModalMessage>
  );
};
