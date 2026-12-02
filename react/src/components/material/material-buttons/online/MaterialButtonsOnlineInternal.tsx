import React, { FC, useState } from "react";
import MaterialSecondaryLink from "../generic/MaterialSecondaryLink";
import MaterialSecondaryButton from "../generic/MaterialSecondaryButton";
import { playerModalId } from "../../player-modal/helper";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import useReaderPlayer from "../../../../core/utils/useReaderPlayer";
import {
  playsInModal,
  readerUrl,
  sampleUrl
} from "../../../reader-player/helper";
import useBiblioAdapter from "../../../../core/utils/useBiblioAdapter";
import LinkButton from "../../../Buttons/LinkButton";
import { Button } from "../../../Buttons/Button";
import { getMaterialType } from "../../../../core/utils/helpers/manifestation-material-type";
import DeleteReservationModal, {
  deleteReservationModalId
} from "../../../../apps/reservation-list/modal/delete-reservation/delete-reservation-modal";
import { ReservationType } from "../../../../core/utils/types/reservation-type";
import useOnlineInternalHandleLoanReservation, {
  DigitalLoanOutcome
} from "../../../../core/utils/useOnlineInternalHandleLoanReservation";
import { onlineInternalModalId } from "../../../../core/utils/helpers/modal-ids";
import { WorkId } from "../../../../core/utils/types/ids";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { statistics } from "../../../../core/statistics/statistics";
import PlayerModal from "../../player-modal/PlayerModal";
import PlayerButton from "../../../reader-player/PlayerButton";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import { useModalIdsToCloseForReservation } from "../../../../core/utils/useModalIdsToCloseForReservation";
import { resolveDigitalLoanButtonState } from "../../../../core/utils/helpers/digital-loan-button";
import useCanCancelReservation from "../../../../core/utils/useCanCancelReservation";
import {
  DigitalLoanableManifestation,
  opensInReader
} from "../../../../core/utils/helpers/digital-loanable-manifestation";

type MaterialButtonsOnlineInternalType = {
  size?: ButtonSize;
  loanableManifestation: DigitalLoanableManifestation;
  dataCy?: string;
  openModal: boolean;
  onOutcome?: (outcome: DigitalLoanOutcome) => void;
  workId: WorkId;
  isEditionPicker?: boolean;
};

const MaterialButtonsOnlineInternal: FC<MaterialButtonsOnlineInternalType> = ({
  size,
  loanableManifestation,
  dataCy = "material-button-online-internal",
  openModal,
  onOutcome,
  workId,
  isEditionPicker = false
}) => {
  const { track } = useEventStatistics();
  const t = useText();
  const viaBiblioAdapter = useBiblioAdapter();
  const { open } = useModalButtonHandler();
  const canCancelReservation = useCanCancelReservation();
  const modalsToClose = useModalIdsToCloseForReservation();
  const modalCloseOptions = isEditionPicker ? { modalsToClose } : undefined;

  const { identifier } = loanableManifestation;
  const {
    orderId,
    holdingProvider,
    isAlreadyReserved,
    isAlreadyLoaned,
    canBeLoaned,
    canBeReserved,
    offerId,
    publizonReservationsClosed,
    canBeSampled,
    reservation,
    isLoading
  } = useReaderPlayer(identifier);

  const { handleModalLoanReservation, isSubmitting } =
    useOnlineInternalHandleLoanReservation({
      openModal,
      modalId: onlineInternalModalId(loanableManifestation),
      material: { identifier, canBeLoaned, canBeReserved, offerId },
      onOutcome,
      workId,
      modalsToClose: isEditionPicker ? modalsToClose : undefined
    });
  const [reservationToDelete, setReservationToDelete] =
    useState<ReservationType | null>(null);

  const manifestationType = getMaterialType([
    loanableManifestation.manifestation
  ]);
  const reseveLabel = openModal
    ? t("reserveWithMaterialTypeText", {
        placeholders: { "@materialType": manifestationType }
      })
    : t("approveReservationText");

  const loanLabel = openModal
    ? t("loanWithMaterialTypeText", {
        placeholders: { "@materialType": manifestationType }
      })
    : t("approveLoanText");

  const tryLabel = t("onlineMaterialTeaserText", {
    placeholders: { "@materialType": manifestationType }
  });

  const buttonState = resolveDigitalLoanButtonState({
    isLoading,
    isSubmitting,
    isAlreadyLoaned,
    isAlreadyReserved,
    canBeLoaned,
    canBeReserved,
    publizonReservationsClosed,
    orderId,
    reservation,
    canCancelReservation: reservation ? canCancelReservation(reservation) : true
  });
  const opensIn = opensInReader(loanableManifestation) ? "reader" : "player";
  const buttonDataCy = `${dataCy}-${opensIn}`;
  const trackOpeningLoan = () =>
    track("click", {
      id: statistics.publizonReadListen.id,
      name: statistics.publizonReadListen.name,
      trackedData: workId
    });

  // A loan opens in the reader through a link, and in the player through a
  // button that may play it in a modal.
  const renderOpenLoanButton = (loanOrderId: string) => {
    if (opensIn === "reader") {
      return (
        <LinkButton
          url={readerUrl(loanOrderId, holdingProvider)}
          buttonType="none"
          variant="filled"
          size={size || "large"}
          dataCy={buttonDataCy}
          trackClick={trackOpeningLoan}
        >
          {t("onlineMaterialReaderText", {
            placeholders: { "@materialType": manifestationType }
          })}
        </LinkButton>
      );
    }

    return (
      <>
        {playsInModal(holdingProvider) && <PlayerModal orderId={loanOrderId} />}
        <PlayerButton
          orderId={loanOrderId}
          provider={holdingProvider}
          label={t("onlineMaterialPlayerText", {
            placeholders: { "@materialType": manifestationType }
          })}
          size={size || "large"}
          dataCy={buttonDataCy}
          trackClick={trackOpeningLoan}
          onPlayInModal={() =>
            open(playerModalId(loanOrderId), modalCloseOptions)
          }
        />
      </>
    );
  };

  const renderMainButton = () => {
    switch (buttonState.kind) {
      case "loading":
        return <MaterialButtonLoading />;

      case "reservation-frozen":
        return (
          <MaterialButtonDisabled
            label={t("reservationDetailsRemoveDigitalReservationText")}
            reason={t("digitalReservationCancelClosedInfoText")}
            size={size}
            dataCy="remove-digital-reservation-button"
          />
        );

      case "reserved":
        return (
          <Button
            dataCy="remove-digital-reservation-button"
            label={t("reservationDetailsRemoveDigitalReservationText")}
            buttonType="none"
            size={size || "large"}
            variant="filled"
            collapsible={false}
            disabled={false}
            onClick={() => {
              setReservationToDelete(buttonState.reservation);
              open(
                deleteReservationModalId(buttonState.reservation),
                modalCloseOptions
              );
            }}
          />
        );

      case "loaned":
        return renderOpenLoanButton(buttonState.orderId);

      case "reservations-closed":
        return (
          <MaterialButtonDisabled
            label={reseveLabel}
            reason={t("digitalReservationsClosedInfoText")}
            size={size}
            dataCy={buttonDataCy}
          />
        );

      case "acquire":
        return (
          <Button
            dataCy={buttonDataCy}
            label={buttonState.by === "reservation" ? reseveLabel : loanLabel}
            buttonType="none"
            variant="filled"
            size={size || "large"}
            onClick={handleModalLoanReservation}
            disabled={false}
            collapsible={false}
          />
        );

      // Nothing applies: a disabled button, not a spinner - the answer is in.
      case "unavailable":
        return (
          <MaterialButtonDisabled
            dataCy={buttonDataCy}
            label={loanLabel}
            size={size}
          />
        );
    }
  };

  // Both teasers link to the sample page; only the route and the test handle
  // differ. The url carries the material type because the page it opens is
  // chosen before the adapter has said what the excerpt is.
  const renderSampleLink = (kind: "ebook" | "audiobook") => (
    <MaterialSecondaryLink
      label={tryLabel}
      size={size || "large"}
      url={sampleUrl(identifier, kind)}
      dataCy={`${dataCy}-${kind === "audiobook" ? "player" : "reader"}-teaser`}
      trackClick={() =>
        track("click", {
          id: statistics.publizonTry.id,
          name: statistics.publizonTry.name,
          trackedData: workId
        })
      }
    />
  );

  // Whether a teaser can be shown at all, before deciding which one. Waits for
  // the providers: a teaser that shows while the loan is still being looked up
  // would flash and vanish.
  const sampleTeaserState = () => {
    if (!openModal) return "none";
    if (isLoading) return "loading";
    if (isAlreadyLoaned) return "none";
    // Not every material has an excerpt - hiding the teaser beats opening an
    // empty reader or player.
    if (!canBeSampled) return "none";
    return "offer";
  };

  const renderReaderTeaserButton = () => {
    const state = sampleTeaserState();
    if (state === "loading") return <MaterialButtonLoading />;
    if (state !== "offer") return null;

    return renderSampleLink("ebook");
  };

  const renderPlayerTeaserButton = () => {
    const state = sampleTeaserState();
    if (state === "loading") return <MaterialButtonLoading />;
    if (state !== "offer") return null;

    // With the flag on the service layer answers samples and Publizon must not
    // stand in. Audiobook samples play on the player page, like digital loans
    // - see DigitalReaderPlayer for why not a modal.
    if (viaBiblioAdapter) {
      return renderSampleLink("audiobook");
    }

    return (
      <>
        <PlayerModal identifier={identifier} />
        <MaterialSecondaryButton
          label={tryLabel}
          size={size || "large"}
          onClick={() => {
            track("click", {
              id: statistics.publizonTry.id,
              name: statistics.publizonTry.name,
              trackedData: workId
            });
            open(playerModalId(identifier), modalCloseOptions);
          }}
          dataCy={`${dataCy}-player-teaser`}
          ariaDescribedBy={t("onlineMaterialTeaserText")}
        />
      </>
    );
  };

  const renderDeleteReservationModal = () => {
    if (!reservationToDelete) return null;

    return (
      <DeleteReservationModal
        modalId={deleteReservationModalId(reservationToDelete)}
        reservations={[reservationToDelete]}
      />
    );
  };

  return (
    <>
      {renderMainButton()}
      {opensIn === "reader"
        ? renderReaderTeaserButton()
        : renderPlayerTeaserButton()}
      {renderDeleteReservationModal()}
    </>
  );
};

export default MaterialButtonsOnlineInternal;
