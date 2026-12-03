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
  DigitalLoanButtonMode
} from "../../../../core/utils/useOnlineInternalHandleLoanReservation";
import { DigitalProvider } from "../../../../core/utils/types/digital-provider";
import { PublizonIdentifier, WorkId } from "../../../../core/utils/types/ids";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { statistics } from "../../../../core/statistics/statistics";
import PlayerModal from "../../player-modal/PlayerModal";
import PlayerButton from "../../../reader-player/PlayerButton";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import {
  DigitalLoanButtonState,
  resolveDigitalLoanButtonState
} from "../../../../core/utils/helpers/digital-loan-button";
import useCanCancelReservation from "../../../../core/utils/useCanCancelReservation";
import {
  DigitalLoanableManifestation,
  opensInReader
} from "../../../../core/utils/helpers/digital-loanable-manifestation";

const getMaterialTypeOf = ({ manifestation }: DigitalLoanableManifestation) =>
  getMaterialType([manifestation]);

const getOpensIn = (loanableManifestation: DigitalLoanableManifestation) =>
  opensInReader(loanableManifestation) ? "reader" : "player";

type OpenLoanButtonProps = {
  loanableManifestation: DigitalLoanableManifestation;
  orderId: string;
  holdingProvider: DigitalProvider | null;
  size: ButtonSize;
  dataCy: string;
  workId: WorkId;
};

/**
 * Opens a loan the patron holds: in the reader through a link, and in the
 * player through a button that may play it in a modal.
 */
const OpenLoanButton: FC<OpenLoanButtonProps> = ({
  loanableManifestation,
  orderId,
  holdingProvider,
  size,
  dataCy,
  workId
}) => {
  const t = useText();
  const { track } = useEventStatistics();
  const { open } = useModalButtonHandler();
  const materialType = getMaterialTypeOf(loanableManifestation);
  const trackOpeningLoan = () =>
    track("click", {
      id: statistics.publizonReadListen.id,
      name: statistics.publizonReadListen.name,
      trackedData: workId
    });

  if (getOpensIn(loanableManifestation) === "reader") {
    return (
      <LinkButton
        url={readerUrl(orderId, holdingProvider)}
        buttonType="none"
        variant="filled"
        size={size}
        dataCy={dataCy}
        trackClick={trackOpeningLoan}
      >
        {t("onlineMaterialReaderText", {
          placeholders: { "@materialType": materialType }
        })}
      </LinkButton>
    );
  }

  return (
    <>
      {playsInModal(holdingProvider) && <PlayerModal orderId={orderId} />}
      <PlayerButton
        orderId={orderId}
        provider={holdingProvider}
        label={t("onlineMaterialPlayerText", {
          placeholders: { "@materialType": materialType }
        })}
        size={size}
        dataCy={dataCy}
        trackClick={trackOpeningLoan}
        onPlayInModal={() => open(playerModalId(orderId))}
      />
    </>
  );
};

type MainButtonProps = {
  buttonState: DigitalLoanButtonState;
  loanableManifestation: DigitalLoanableManifestation;
  holdingProvider: DigitalProvider | null;
  /** Whether a press opens the confirmation modal, or confirms in it. */
  opensConfirmation: boolean;
  size: ButtonSize;
  dataCy: string;
  workId: WorkId;
  onAcquire: () => void;
  onRemoveReservation: (reservation: ReservationType) => void;
};

/** The one button that says what can be done with a digital material now. */
const MainButton: FC<MainButtonProps> = ({
  buttonState,
  loanableManifestation,
  holdingProvider,
  opensConfirmation,
  size,
  dataCy,
  workId,
  onAcquire,
  onRemoveReservation
}) => {
  const t = useText();
  const materialType = getMaterialTypeOf(loanableManifestation);
  const reserveLabel = opensConfirmation
    ? t("reserveWithMaterialTypeText", {
        placeholders: { "@materialType": materialType }
      })
    : t("approveReservationText");
  const loanLabel = opensConfirmation
    ? t("loanWithMaterialTypeText", {
        placeholders: { "@materialType": materialType }
      })
    : t("approveLoanText");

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
          size={size}
          variant="filled"
          collapsible={false}
          disabled={false}
          onClick={() => onRemoveReservation(buttonState.reservation)}
        />
      );

    case "loaned":
      return (
        <OpenLoanButton
          loanableManifestation={loanableManifestation}
          orderId={buttonState.orderId}
          holdingProvider={holdingProvider}
          size={size}
          dataCy={dataCy}
          workId={workId}
        />
      );

    case "reservations-closed":
      return (
        <MaterialButtonDisabled
          label={reserveLabel}
          reason={t("digitalReservationsClosedInfoText")}
          size={size}
          dataCy={dataCy}
        />
      );

    case "acquire":
      return (
        <Button
          dataCy={dataCy}
          label={buttonState.by === "reservation" ? reserveLabel : loanLabel}
          buttonType="none"
          variant="filled"
          size={size}
          onClick={onAcquire}
          disabled={false}
          collapsible={false}
        />
      );

    // Nothing applies: a disabled button, not a spinner - the answer is in.
    case "unavailable":
      return (
        <MaterialButtonDisabled dataCy={dataCy} label={loanLabel} size={size} />
      );
  }
};

type SampleTeaserProps = {
  /**
   * - `loading`: the providers have not answered. A teaser that shows while
   *   the loan is still being looked up would flash and vanish.
   * - `none`: there is no excerpt to offer, or the patron holds the loan.
   */
  state: "loading" | "offer" | "none";
  loanableManifestation: DigitalLoanableManifestation;
  size: ButtonSize;
  dataCy: string;
  workId: WorkId;
};

/** Offers an excerpt of a digital material, in the reader or the player. */
const SampleTeaser: FC<SampleTeaserProps> = ({
  state,
  loanableManifestation,
  size,
  dataCy,
  workId
}) => {
  const viaBiblioAdapter = useBiblioAdapter();

  if (state === "loading") {
    return <MaterialButtonLoading />;
  }

  if (state === "none") {
    return null;
  }

  if (getOpensIn(loanableManifestation) === "reader") {
    return (
      <SampleLink
        kind="ebook"
        loanableManifestation={loanableManifestation}
        size={size}
        dataCy={`${dataCy}-reader-teaser`}
        workId={workId}
      />
    );
  }

  // With the flag on the service layer answers samples and Publizon must not
  // stand in. Audiobook samples play on the player page, like digital loans
  // - see DigitalReaderPlayer for why not a modal.
  if (viaBiblioAdapter) {
    return (
      <SampleLink
        kind="audiobook"
        loanableManifestation={loanableManifestation}
        size={size}
        dataCy={`${dataCy}-player-teaser`}
        workId={workId}
      />
    );
  }

  return (
    <PlayerModalSampleButton
      identifier={loanableManifestation.identifier}
      materialType={getMaterialTypeOf(loanableManifestation)}
      size={size}
      dataCy={`${dataCy}-player-teaser`}
      workId={workId}
    />
  );
};

const useSampleTeaser = ({
  materialType,
  workId
}: {
  materialType: string;
  workId: WorkId;
}) => {
  const t = useText();
  const { track } = useEventStatistics();

  return {
    label: t("onlineMaterialTeaserText", {
      placeholders: { "@materialType": materialType }
    }),
    trackSampling: () =>
      track("click", {
        id: statistics.publizonTry.id,
        name: statistics.publizonTry.name,
        trackedData: workId
      })
  };
};

type SampleLinkProps = {
  kind: "ebook" | "audiobook";
  loanableManifestation: DigitalLoanableManifestation;
  size: ButtonSize;
  dataCy: string;
  workId: WorkId;
};

/**
 * Links to the sample page. The url carries the material type because the
 * page it opens is chosen before the adapter has said what the excerpt is.
 */
const SampleLink: FC<SampleLinkProps> = ({
  kind,
  loanableManifestation,
  size,
  dataCy,
  workId
}) => {
  const { label, trackSampling } = useSampleTeaser({
    materialType: getMaterialTypeOf(loanableManifestation),
    workId
  });

  return (
    <MaterialSecondaryLink
      label={label}
      size={size}
      url={sampleUrl(loanableManifestation.identifier, kind)}
      dataCy={dataCy}
      trackClick={trackSampling}
    />
  );
};

type PlayerModalSampleButtonProps = {
  identifier: PublizonIdentifier;
  materialType: string;
  size: ButtonSize;
  dataCy: string;
  workId: WorkId;
};

/** Plays Publizon's excerpt of an audiobook in a modal. */
const PlayerModalSampleButton: FC<PlayerModalSampleButtonProps> = ({
  identifier,
  materialType,
  size,
  dataCy,
  workId
}) => {
  const t = useText();
  const { open } = useModalButtonHandler();
  const { label, trackSampling } = useSampleTeaser({ materialType, workId });

  return (
    <>
      <PlayerModal identifier={identifier} />
      <MaterialSecondaryButton
        label={label}
        size={size}
        onClick={() => {
          trackSampling();
          open(playerModalId(identifier));
        }}
        dataCy={dataCy}
        ariaDescribedBy={t("onlineMaterialTeaserText")}
      />
    </>
  );
};

type MaterialButtonsOnlineInternalType = {
  size: ButtonSize;
  loanableManifestation: DigitalLoanableManifestation;
  dataCy?: string;
  mode: DigitalLoanButtonMode;
  workId: WorkId;
};

/** The buttons that loan, reserve, open or sample a digital material. */
const MaterialButtonsOnlineInternal: FC<MaterialButtonsOnlineInternalType> = ({
  size,
  loanableManifestation,
  dataCy = "material-button-online-internal",
  mode,
  workId
}) => {
  const { open } = useModalButtonHandler();
  const canCancelReservation = useCanCancelReservation();
  const { identifier } = loanableManifestation;
  const readerPlayer = useReaderPlayer(identifier);
  const { canBeLoaned, canBeReserved, offerId, reservation } = readerPlayer;
  const { handleModalLoanReservation, isSubmitting } =
    useOnlineInternalHandleLoanReservation({
      mode,
      material: { identifier, canBeLoaned, canBeReserved, offerId },
      workId
    });
  const [reservationToDelete, setReservationToDelete] =
    useState<ReservationType | null>(null);

  const opensConfirmation = mode.kind === "opens-confirmation";
  const buttonState = resolveDigitalLoanButtonState({
    ...readerPlayer,
    isSubmitting,
    canCancelReservation: reservation ? canCancelReservation(reservation) : true
  });

  // Only the material page offers an excerpt, and only of a material the
  // patron does not hold. Not every material has one - hiding the teaser
  // beats opening an empty reader or player.
  const getSampleTeaserState = () => {
    if (!opensConfirmation) return "none";
    if (readerPlayer.isLoading) return "loading";

    return readerPlayer.isAlreadyLoaned || !readerPlayer.canBeSampled
      ? "none"
      : "offer";
  };

  return (
    <>
      <MainButton
        buttonState={buttonState}
        loanableManifestation={loanableManifestation}
        holdingProvider={readerPlayer.holdingProvider}
        opensConfirmation={opensConfirmation}
        size={size}
        dataCy={`${dataCy}-${getOpensIn(loanableManifestation)}`}
        workId={workId}
        onAcquire={handleModalLoanReservation}
        onRemoveReservation={(reservationToRemove) => {
          setReservationToDelete(reservationToRemove);
          open(deleteReservationModalId(reservationToRemove));
        }}
      />
      <SampleTeaser
        state={getSampleTeaserState()}
        loanableManifestation={loanableManifestation}
        size={size}
        dataCy={dataCy}
        workId={workId}
      />
      {reservationToDelete && (
        <DeleteReservationModal
          modalId={deleteReservationModalId(reservationToDelete)}
          reservations={[reservationToDelete]}
        />
      )}
    </>
  );
};

export default MaterialButtonsOnlineInternal;
