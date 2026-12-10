import React, { Fragment, useId, useState } from "react";
import clsx from "clsx";
import { useText } from "../../../core/utils/text";
import { Button } from "../../Buttons/Button";
import { StaticCover } from "../../cover/static-cover";

export type UIManifestationPickerOption = {
  key: string;
  label: string;
  helpText: string | null;
  isChecked: boolean;
};

export type UIManifestationPickerAccess =
  | { kind: "single"; option: UIManifestationPickerOption }
  | { kind: "choice"; options: UIManifestationPickerOption[] };

export type UIManifestationPickerCardContent = {
  key: string;
  title: string;
  year: string | null;
  materialType: string;
  coverSrc: string | null;
  isSelected: boolean;
  access: UIManifestationPickerAccess;
  details: { label: string; value: string }[];
};

export type UIManifestationPickerProps = {
  title: string;
  subtitle: string;
  cards: UIManifestationPickerCardContent[];
  onChooseOption: (optionKey: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The picker's content: a card per manifestation, each with its accesses.
 */
export const UIManifestationPicker = ({
  title,
  subtitle,
  cards,
  onChooseOption,
  onConfirm,
  onCancel
}: UIManifestationPickerProps) => {
  const t = useText();
  const titleId = useId();

  return (
    <section
      className="modal-manifestation-picker__dialog"
      aria-labelledby={titleId}
    >
      <header className="modal-manifestation-picker__header">
        <h2 id={titleId} className="modal-manifestation-picker__title">
          {title}
        </h2>
        <p className="modal-manifestation-picker__subtitle">{subtitle}</p>
      </header>

      <div className="modal-manifestation-picker__content">
        {cards.length > 1 && (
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
          {cards.map((card) => (
            <UIManifestationPickerCard
              key={card.key}
              card={card}
              onChooseOption={onChooseOption}
            />
          ))}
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

type UIManifestationPickerCardProps = {
  card: UIManifestationPickerCardContent;
  onChooseOption: (optionKey: string) => void;
};

const UIManifestationPickerCard = ({
  card,
  onChooseOption
}: UIManifestationPickerCardProps) => {
  const t = useText();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article
      className={clsx("manifestation-picker-card", {
        "manifestation-picker-card--selected": card.isSelected
      })}
      data-cy="manifestation-picker-card"
    >
      <div className="manifestation-picker-card__info">
        <div className="manifestation-picker-card__cover">
          <StaticCover src={card.coverSrc ?? undefined} displaySize="2xsmall" />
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

      <UIManifestationPickerAccessOptions
        access={card.access}
        onChooseOption={onChooseOption}
      />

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
          {card.details.map((detail) => (
            <Fragment key={detail.label}>
              <dt>{detail.label}</dt>
              <dd>{detail.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </article>
  );
};

type UIManifestationPickerAccessOptionsProps = {
  access: UIManifestationPickerAccess;
  onChooseOption: (optionKey: string) => void;
};

/**
 * One access reads as text, several get radio buttons.
 */
const UIManifestationPickerAccessOptions = ({
  access,
  onChooseOption
}: UIManifestationPickerAccessOptionsProps) => {
  const t = useText();

  switch (access.kind) {
    case "single":
      // Still a radio, visually hidden, so the card can be chosen by keyboard.
      return (
        <UIManifestationPickerRadio
          option={access.option}
          isInputVisible={false}
          onChooseOption={onChooseOption}
        />
      );
    case "choice":
      return (
        <fieldset className="manifestation-picker-card__access">
          <legend className="manifestation-picker-card__legend">
            {t("manifestationPickerAccessHeadingText")}
          </legend>
          {access.options.map((option) => (
            <UIManifestationPickerRadio
              key={option.key}
              option={option}
              isInputVisible
              onChooseOption={onChooseOption}
            />
          ))}
        </fieldset>
      );
  }
};

type UIManifestationPickerRadioProps = {
  option: UIManifestationPickerOption;
  isInputVisible: boolean;
  onChooseOption: (optionKey: string) => void;
};

const UIManifestationPickerRadio = ({
  option,
  isInputVisible,
  onChooseOption
}: UIManifestationPickerRadioProps) => (
  <label
    className={clsx("manifestation-picker-card__option", {
      "manifestation-picker-card__option--checked":
        isInputVisible && option.isChecked,
      "manifestation-picker-card__option--hidden-input": !isInputVisible
    })}
  >
    <input
      type="radio"
      className="manifestation-picker-card__radio"
      name="manifestation-picker-option"
      checked={option.isChecked}
      onChange={() => onChooseOption(option.key)}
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
