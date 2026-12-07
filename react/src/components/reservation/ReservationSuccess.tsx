import FocusTrap from "focus-trap-react";
import React from "react";
import { useDispatch } from "react-redux";
import { closeAllModals } from "../../core/modal.slice";
import { useText } from "../../core/utils/text";
import { Button } from "../Buttons/Button";
import MaterialGrid, {
  MaterialGridItemProps
} from "../material-grid/MaterialGrid";

type ReservationSuccessProps = {
  title: string;
  children: React.ReactNode;
  closeButtonProps: { dataCy: string };
  recommendations?: React.ReactNode;
};

/**
 * What every reservation success looks like, physical or digital: a centred
 * message about the reserved material with an OK button, and recommendations
 * below it.
 */
export const ReservationSuccess = ({
  title,
  children,
  closeButtonProps,
  recommendations
}: ReservationSuccessProps) => {
  const dispatch = useDispatch();
  const t = useText();

  return (
    <FocusTrap
      focusTrapOptions={{
        allowOutsideClick: true
      }}
    >
      <section className="reservation-modal reservation-success">
        <div className="reservation-success__text-section">
          <h2
            data-cy="reservation-success-title-text"
            className="text-header-h3 text-section__title"
          >
            {`"${title}" ${t("reservationSuccesIsReservedForYouText")}`}
          </h2>
          {children}
          <Button
            dataCy={closeButtonProps.dataCy}
            classNames="reservation-modal__confirm-button"
            label={t("okButtonText")}
            buttonType="none"
            disabled={false}
            collapsible={false}
            size="small"
            variant="filled"
            onClick={() => {
              dispatch(closeAllModals());
            }}
          />
        </div>
        {recommendations}
      </section>
    </FocusTrap>
  );
};

type ReservationSuccessParagraphProps = {
  children: React.ReactNode;
  dataCy?: string;
};

/** A paragraph of the message in a reservation success. */
export const ReservationSuccessParagraph = ({
  children,
  dataCy
}: ReservationSuccessParagraphProps) => (
  <p data-cy={dataCy} className="reservation-success__text">
    {children}
  </p>
);

type ReservationSuccessRecommendationsProps = {
  materials: MaterialGridItemProps[];
};

/**
 * The recommendations below a reservation success. Renders nothing until
 * there is at least one.
 */
export const ReservationSuccessRecommendations = ({
  materials
}: ReservationSuccessRecommendationsProps) => {
  const t = useText();

  if (materials.length === 0) {
    return null;
  }

  return (
    <div className="reservation-success__recommendations">
      <h3 className="reservation-success__recommendations-title">
        {t("reservationRecommendationsTitleText")}
      </h3>
      <MaterialGrid initialMaximumDisplay={4} materials={materials} />
    </div>
  );
};
