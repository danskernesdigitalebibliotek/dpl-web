import React, { useState } from "react";
import { getMaterialType } from "../../core/utils/helpers/manifestation-material-type";
import { useText } from "../../core/utils/text";
import { Cover } from "../cover/cover";
import { getAuthorLine } from "./helper";
import ModalMessage from "../message/modal-message/ModalMessage";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import MaterialAvailabilityTextOnline from "../material/MaterialAvailabilityText/online/MaterialAvailabilityTextOnline";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import NotificationListItems from "./NotificationListItems";
import MaterialButtonsOnlineInternal from "../material/material-buttons/online/MaterialButtonsOnlineInternal";
import { onlineInternalModalId } from "../../core/utils/helpers/modal-ids";
import { DigitalLoanOutcome } from "../../core/utils/useOnlineInternalHandleLoanReservation";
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
  const t = useText();
  // Null while the patron has yet to confirm, or the request is running.
  const [outcome, setOutcome] = useState<DigitalLoanOutcome | null>(null);

  const { manifestation } = loanableManifestation;
  const manifestationType = getMaterialType([manifestation]);
  const authorLine = getAuthorLine(manifestation, t);

  const { data: userData } = usePatronData();
  const { canBeReserved } = useReaderPlayer(loanableManifestation.identifier);

  if (outcome?.kind === "loaned") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseLoanedTitleText")}
        subTitle={t("onlineInternalResponseLoanedSubtitleText", {
          placeholders: { "@title": manifestation.titles.main[0] }
        })}
      >
        {/* Accepting an offer answers with the loan id only, so the
            expiration date is not always known - the loan succeeded either
            way, and the sentence about the date is simply left out. */}
        {outcome.expirationDateUtc && (
          <p
            data-cy="open-oprder-response-status-text"
            className="text-body-medium-regular pt-24 mb-24"
          >
            {t("onlineInternalSuccessLoanedText", {
              placeholders: {
                "@expirationDate": formatDate(outcome.expirationDateUtc)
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
  }

  if (outcome?.kind === "reserved") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseReservedTitleText")}
        subTitle={t("onlineInternalResponseReservedSubtitleText", {
          placeholders: { "@title": manifestation.titles.main[0] }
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

  if (outcome?.kind === "failed") {
    return (
      <ModalMessage
        title={t("onlineInternalResponseErrorTitleText")}
        subTitle={t("onlineInternalResponseErrorSubtitleText", {
          placeholders: { "@title": manifestation.titles.main[0] }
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
          {outcome.error ? (
            <>{getPublizonErrorStatusText(outcome.error, t)}</>
          ) : (
            <>{t("onlineInternalErrorsText")}</>
          )}
        </p>
      </ModalMessage>
    );
  }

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
            onOutcome={setOutcome}
          />
        </div>
        {canBeReserved && (
          <>
            <div className="reservation-modal-list">
              {userData?.patron && (
                <NotificationListItems patron={userData.patron} />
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

export default OnlineInternalModalBody;
