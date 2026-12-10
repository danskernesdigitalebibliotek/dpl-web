import React, { useState } from "react";
import { useText } from "../../core/utils/text";
import { Cover } from "../cover/cover";
import { getAuthorLine } from "./helper";
import { getMaterialTypeOfRecords } from "../material/helper";
import ModalMessage from "../message/modal-message/ModalMessage";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import { RequestStatus } from "../../core/utils/types/request";
import MaterialAvailabilityTextOnline from "../material/MaterialAvailabilityText/online/MaterialAvailabilityTextOnline";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import OnlineInternalModalUserListItems from "./OnlineInternalModalUserListItems";
import MaterialButtonsOnlineInternal from "../material/material-buttons/online/MaterialButtonsOnlineInternal";
import { onlineInternalModalIdForRecord } from "./online-internal-modal-id";
import { ApiResult, CreateLoanResult } from "../../core/publizon/model";
import { formatDate } from "../../core/utils/helpers/date";
import { getPublizonErrorStatusText } from "../../core/utils/helpers/publizon";
import { WorkId } from "../../core/utils/types/ids";
import { DigitalLoanableRecord } from "../../core/utils/helpers/record";

type OnlineInternalModalBodyProps = {
  loanableRecord: DigitalLoanableRecord;
  workId: WorkId;
};

const OnlineInternalModalBody = ({
  loanableRecord,
  workId
}: OnlineInternalModalBodyProps) => {
  const t = useText();
  const [loanStatus, setloanStatus] = useState<RequestStatus>("idle");
  const [reservationStatus, setReservationStatus] =
    useState<RequestStatus>("idle");
  const [loanResponse, setLoanResponse] = useState<CreateLoanResult | null>(
    null
  );
  const [reservationOrLoanErrorResponse, setReservationOrLoanErrorResponse] =
    useState<ApiResult | null>(null);

  const { record } = loanableRecord;
  const manifestationType = getMaterialTypeOfRecords([record]);
  const authorLine = getAuthorLine(record, t);

  const { data: userData } = usePatronData();
  const { canBeReserved } = useReaderPlayer(loanableRecord.identifier);

  if (loanStatus === "success") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseLoanedTitleText")}
        subTitle={t("onlineInternalResponseLoanedSubtitleText", {
          placeholders: { "@title": record.title }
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
          loanableManifestation={loanableRecord}
          workId={workId}
        />
      </ModalMessage>
    );
  }

  if (reservationStatus === "success") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseReservedTitleText")}
        subTitle={t("onlineInternalResponseReservedSubtitleText", {
          placeholders: { "@title": record.title }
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
  }

  if (reservationStatus === "error" || loanStatus === "error") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseErrorTitleText")}
        subTitle={t("onlineInternalResponseErrorSubtitleText", {
          placeholders: { "@title": record.title }
        })}
        ctaButton={{
          text: t("tryAginButtonText"),
          modalId: onlineInternalModalIdForRecord(loanableRecord),
          dataCy: "online-internal-close-button"
        }}
      >
        <p
          data-cy="open-oprder-response-status-text"
          className="text-body-medium-regular pt-24"
        >
          {reservationOrLoanErrorResponse ? (
            <>{getPublizonErrorStatusText(reservationOrLoanErrorResponse, t)}</>
          ) : (
            <>{t("onlineInternalErrorsText")}</>
          )}
        </p>
      </ModalMessage>
    );
  }

  if (reservationStatus === "idle" || loanStatus === "idle") {
    return (
      <section className="reservation-modal">
        <header className="reservation-modal-header">
          <Cover ids={[record.pid]} size="medium" animate />
          <div className="reservation-modal-description">
            <div className="reservation-modal-tag">{manifestationType}</div>
            <h2 className="text-header-h2 mt-22 mb-8">{record.mainTitles}</h2>
            {authorLine && (
              <p className="text-body-medium-regular">{authorLine}</p>
            )}
          </div>
        </header>

        <div>
          <div className="reservation-modal-submit">
            <MaterialAvailabilityTextOnline
              loanableManifestation={loanableRecord}
            />
            <MaterialButtonsOnlineInternal
              workId={workId}
              openModal={false}
              loanableManifestation={loanableRecord}
              setReservationStatus={setReservationStatus}
              setLoanStatus={setloanStatus}
              setLoanResponse={setLoanResponse}
              setReservationOrLoanErrorResponse={
                setReservationOrLoanErrorResponse
              }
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
  }

  return null;
};

export default OnlineInternalModalBody;
