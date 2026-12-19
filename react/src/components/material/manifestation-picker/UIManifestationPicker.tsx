import React, { Fragment, ReactNode, useId, useRef, useState } from "react";
import clsx from "clsx";
import { useText } from "../../../core/utils/text";
import { useIsOverflowing } from "../../../core/utils/useIsOverflowing";
import { Button } from "../../Buttons/Button";
import { StaticCover } from "../../cover/static-cover";
import {
  isNonEmpty,
  NonEmptyArray
} from "../../../core/utils/helpers/non-empty-array";

type UIManifestationPickerProps = {
  title: string;
  subtitle: string;
  showsNewestFirst: boolean;
  cards: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The picker's dialog: a header, the cards and the buttons.
 */
export const UIManifestationPicker = ({
  title,
  subtitle,
  showsNewestFirst,
  cards,
  onConfirm,
  onCancel
}: UIManifestationPickerProps) => {
  const t = useText();
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const isOverflowing = useIsOverflowing(contentRef);

  return (
    <section
      className={clsx("modal-manifestation-picker__dialog", {
        "modal-manifestation-picker__dialog--overflowing": isOverflowing
      })}
      aria-labelledby={titleId}
    >
      <header className="modal-manifestation-picker__header">
        <h2 id={titleId} className="modal-manifestation-picker__title">
          {title}
        </h2>
        <p className="modal-manifestation-picker__subtitle">{subtitle}</p>
      </header>

      <div ref={contentRef} className="modal-manifestation-picker__content">
        {showsNewestFirst && (
          <p className="modal-manifestation-picker__intro">
            {t("manifestationPickerNewestFirstText")}
          </p>
        )}
        {/* One radio group across every card, so the arrow keys move
            between manifestations as well as between their accesses. */}
        <div
          role="radiogroup"
          aria-labelledby={titleId}
          className="modal-manifestation-picker__cards"
        >
          {cards}
        </div>
      </div>

      <footer className="modal-manifestation-picker__footer">
        <Button
          label={t("manifestationPickerCancelText")}
          buttonType="none"
          variant="outline"
          size="medium"
          collapsible={false}
          onClick={onCancel}
          dataCy="manifestation-picker-cancel"
        />
        <Button
          label={t("manifestationPickerConfirmText")}
          buttonType="none"
          variant="filled"
          size="medium"
          collapsible={false}
          onClick={onConfirm}
          dataCy="manifestation-picker-confirm"
        />
      </footer>
    </section>
  );
};

type UIManifestationPickerCardContent = {
  title: string;
  materialType: string;
  isSelected: boolean;
  year?: string;
  coverSrc?: string;
  details: ManifestationDetail[];
};

type UIManifestationPickerCardProps = {
  card: UIManifestationPickerCardContent;
  access: ReactNode;
};

/**
 * A manifestation, its accesses and its details behind a toggle.
 */
export const UIManifestationPickerCard = ({
  card,
  access
}: UIManifestationPickerCardProps) => {
  return (
    <article
      className={clsx("manifestation-picker-card", {
        "manifestation-picker-card--selected": card.isSelected
      })}
      data-cy="manifestation-picker-card"
    >
      <div className="manifestation-picker-card__info">
        <div className="manifestation-picker-card__cover">
          <StaticCover src={card.coverSrc} displaySize="2xsmall" />
        </div>
        <div className="manifestation-picker-card__text">
          <h3 className="manifestation-picker-card__title">
            {card.title}
            {card.year && ` (${card.year})`}
          </h3>
          <p className="manifestation-picker-card__material-type">
            {card.materialType}
          </p>
        </div>
      </div>

      {access}

      {isNonEmpty(card.details) && (
        <UIManifestationDetails details={card.details} />
      )}
    </article>
  );
};

type UIManifestationPickerAccessChoiceProps = {
  children: ReactNode;
};

/**
 * Several accesses to choose between, under a heading.
 */
export const UIManifestationPickerAccessChoice = ({
  children
}: UIManifestationPickerAccessChoiceProps) => {
  const t = useText();

  return (
    <fieldset className="manifestation-picker-card__access">
      <legend className="manifestation-picker-card__legend">
        {t("manifestationPickerAccessHeadingText")}
      </legend>
      {children}
    </fieldset>
  );
};

type UIManifestationPickerOptionContent = {
  label: string;
  helpText: string | null;
  isChecked: boolean;
};

type UIManifestationPickerOptionProps = {
  option: UIManifestationPickerOptionContent;
  isInputVisible: boolean;
  onChoose: () => void;
};

/**
 * An option. Without a visible input it reads as text, but stays a radio so
 * it can be chosen by keyboard.
 */
export const UIManifestationPickerOption = ({
  option,
  isInputVisible,
  onChoose
}: UIManifestationPickerOptionProps) => (
  <label
    className={clsx("manifestation-picker-card__option", {
      "manifestation-picker-card__option--hidden-input": !isInputVisible
    })}
  >
    <input
      type="radio"
      className="manifestation-picker-card__radio"
      name="manifestation-picker-option"
      checked={option.isChecked}
      onChange={onChoose}
      data-cy="manifestation-picker-option"
    />
    <span className="manifestation-picker-card__option-label">
      {option.label}
    </span>
    {option.helpText && (
      <span className="manifestation-picker-card__option-help-text">
        {option.helpText}
      </span>
    )}
  </label>
);

type ManifestationDetail = { label: string; value: string };

type UIManifestationDetailsProps = {
  details: NonEmptyArray<ManifestationDetail>;
};

/**
 * Shows the manifestation's details, either expanded or collapsed
 */
const UIManifestationDetails = ({ details }: UIManifestationDetailsProps) => {
  const t = useText();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <button
        type="button"
        className="manifestation-picker-card__details-toggle"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {t("manifestationPickerSeeDetailsText")}
      </button>
      {isExpanded && (
        <dl className="manifestation-picker-card__details">
          {details.map((detail) => (
            <Fragment key={detail.label}>
              <dt>{detail.label}</dt>
              <dd>{detail.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </>
  );
};
