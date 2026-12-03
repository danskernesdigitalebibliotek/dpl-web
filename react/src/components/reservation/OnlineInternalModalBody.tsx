import React, { useState } from "react";
import { getMaterialType } from "../../core/utils/helpers/manifestation-material-type";
import { useText } from "../../core/utils/text";
import { Cover } from "../cover/cover";
import { getAuthorLine } from "./helper";
import ModalMessage from "../message/modal-message/ModalMessage";
import MaterialAvailabilityTextOnline from "../material/MaterialAvailabilityText/online/MaterialAvailabilityTextOnline";
import useReaderPlayer from "../../core/utils/useReaderPlayer";
import NotificationListItems from "./NotificationListItems";
import MaterialButtonsOnlineInternal from "../material/material-buttons/online/MaterialButtonsOnlineInternal";
import { DigitalLoanOutcome } from "../../core/utils/useOnlineInternalHandleLoanReservation";
import { formatDate } from "../../core/utils/helpers/date";
import { getPublizonErrorStatusText } from "../../core/utils/helpers/publizon";
import { Patron } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import { DigitalLoanableManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

type OnlineInternalModalBodyProps = {
  modalId: string;
  loanableManifestation: DigitalLoanableManifestation;
  workId: WorkId;
  patron: Patron | null;
};

type LoanOutcomeMessageProps = Omit<OnlineInternalModalBodyProps, "patron"> & {
  outcome: DigitalLoanOutcome;
  onOutcome: (outcome: DigitalLoanOutcome) => void;
};

/** Tells the patron how the loan or the reservation ended. */
const LoanOutcomeMessage = ({
  outcome,
  onOutcome,
  modalId,
  loanableManifestation,
  workId
}: LoanOutcomeMessageProps) => {
  const t = useText();
  const title = loanableManifestation.manifestation.titles.main[0];

  switch (outcome.kind) {
    case "loaned":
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
            mode={{ kind: "confirms", onOutcome }}
            size="large"
            loanableManifestation={loanableManifestation}
            workId={workId}
          />
        </ModalMessage>
      );

    case "reserved":
      return (
        <ModalMessage
          title={t("onlineInternalResponseReservedTitleText")}
          subTitle={t("onlineInternalResponseReservedSubtitleText", {
            placeholders: { "@title": title }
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

    case "failed":
      return (
        <ModalMessage
          title={t("onlineInternalResponseErrorTitleText")}
          subTitle={t("onlineInternalResponseErrorSubtitleText", {
            placeholders: { "@title": title }
          })}
          ctaButton={{
            text: t("tryAginButtonText"),
            modalId,
            dataCy: "online-internal-close-button"
          }}
        >
          <p
            data-cy="open-oprder-response-status-text"
            className="text-body-medium-regular pt-24"
          >
            {outcome.error
              ? getPublizonErrorStatusText(outcome.error, t)
              : t("onlineInternalErrorsText")}
          </p>
        </ModalMessage>
      );
  }
};

type LoanConfirmationProps = Omit<OnlineInternalModalBodyProps, "modalId"> & {
  onOutcome: (outcome: DigitalLoanOutcome) => void;
};

/** Where the patron confirms a loan or a reservation of a digital material. */
const LoanConfirmation = ({
  loanableManifestation,
  workId,
  patron,
  onOutcome
}: LoanConfirmationProps) => {
  const t = useText();
  const { manifestation } = loanableManifestation;
  const authorLine = getAuthorLine(manifestation, t);
  const { canBeReserved } = useReaderPlayer(loanableManifestation.identifier);

  return (
    <section className="reservation-modal">
      <header className="reservation-modal-header">
        <Cover ids={[manifestation.pid]} size="medium" animate />
        <div className="reservation-modal-description">
          <div className="reservation-modal-tag">
            {getMaterialType([manifestation])}
          </div>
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
            mode={{ kind: "confirms", onOutcome }}
            size="large"
            workId={workId}
            loanableManifestation={loanableManifestation}
          />
        </div>
        {canBeReserved && (
          <>
            <div className="reservation-modal-list">
              {patron && <NotificationListItems patron={patron} />}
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

const OnlineInternalModalBody = ({
  modalId,
  loanableManifestation,
  workId,
  patron
}: OnlineInternalModalBodyProps) => {
  // Null while the patron has yet to confirm, or the request is running.
  const [outcome, setOutcome] = useState<DigitalLoanOutcome | null>(null);

  return outcome ? (
    <LoanOutcomeMessage
      outcome={outcome}
      onOutcome={setOutcome}
      modalId={modalId}
      loanableManifestation={loanableManifestation}
      workId={workId}
    />
  ) : (
    <LoanConfirmation
      loanableManifestation={loanableManifestation}
      workId={workId}
      patron={patron}
      onOutcome={setOutcome}
    />
  );
};

export default OnlineInternalModalBody;
