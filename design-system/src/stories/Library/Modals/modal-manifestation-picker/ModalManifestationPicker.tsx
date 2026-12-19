import clsx from "clsx";
import { Fragment, RefObject, useEffect, useId, useRef, useState } from "react";
import Modal from "../Modal";
import { Button } from "../../Buttons/button/Button";
import Cover from "../../cover/Cover";

type Option = {
  label: string;
  helpText?: string;
  isChecked: boolean;
};

export type ManifestationPickerCardProps = {
  title: string;
  materialType: string;
  options: Option[];
  details: { label: string; value: string }[];
};

export type ModalManifestationPickerProps = {
  showModal: boolean;
  title: string;
  subtitle: string;
  cards: ManifestationPickerCardProps[];
};

export const ModalManifestationPicker = ({
  showModal,
  title,
  subtitle,
  cards,
}: ModalManifestationPickerProps) => {
  const titleId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const isOverflowing = useIsOverflowing(contentRef);

  return (
    <Modal
      shownModal={showModal}
      classNames="modal-manifestation-picker modal--no-padding"
      // Keeps the close button in the dialog's corner, as react's picker does.
      orientation="right"
    >
      <section
        className={clsx("modal-manifestation-picker__dialog", {
          "modal-manifestation-picker__dialog--overflowing": isOverflowing,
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
          {cards.length > 1 && (
            <p className="modal-manifestation-picker__intro">
              Nyeste udgave først.
            </p>
          )}
          <div
            role="radiogroup"
            aria-labelledby={titleId}
            className="modal-manifestation-picker__cards"
          >
            {cards.map((card) => (
              <ManifestationPickerCard key={card.title} {...card} />
            ))}
          </div>
        </div>
        <footer className="modal-manifestation-picker__footer">
          <Button
            label="Annullér"
            buttonType="none"
            variant="outline"
            size="medium"
            collapsible={false}
            disabled={false}
          />
          <Button
            label="Vælg"
            buttonType="none"
            variant="filled"
            size="medium"
            collapsible={false}
            disabled={false}
          />
        </footer>
      </section>
    </Modal>
  );
};

// The same as react's useIsOverflowing, which sets the class in the real
// picker.
const useIsOverflowing = (ref: RefObject<HTMLElement | null>) => {
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }

    const observer = new ResizeObserver(() =>
      setIsOverflowing(element.scrollHeight > element.clientHeight),
    );
    observer.observe(element);
    Array.from(element.children).forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, [ref]);

  return isOverflowing;
};

const ManifestationPickerCard = ({
  title,
  materialType,
  options,
  details,
}: ManifestationPickerCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isSelected = options.some((option) => option.isChecked);
  const hasChoice = options.length > 1;

  return (
    <article
      className={clsx("manifestation-picker-card", {
        "manifestation-picker-card--selected": isSelected,
      })}
    >
      <div className="manifestation-picker-card__info">
        <div className="manifestation-picker-card__cover">
          <Cover
            src="images/book_cover_1.jpg"
            size="xsmall"
            displaySize="2xsmall"
            animate={false}
          />
        </div>
        <div className="manifestation-picker-card__text">
          <h3 className="manifestation-picker-card__title">{title}</h3>
          <p className="manifestation-picker-card__material-type">
            {materialType}
          </p>
        </div>
      </div>

      {hasChoice ? (
        <fieldset className="manifestation-picker-card__access">
          <legend className="manifestation-picker-card__legend">
            Bestillingsmuligheder
          </legend>
          {options.map((option) => (
            <ManifestationPickerOption
              key={option.label}
              option={option}
              isInputVisible
            />
          ))}
        </fieldset>
      ) : (
        <ManifestationPickerOption option={options[0]} isInputVisible={false} />
      )}

      {details.length > 0 && (
        <button
          type="button"
          className="manifestation-picker-card__details-toggle"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          Se detaljer
        </button>
      )}
      {isExpanded && details.length > 0 && (
        <dl className="manifestation-picker-card__details">
          {details.map((detail) => (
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

const ManifestationPickerOption = ({
  option,
  isInputVisible,
}: {
  option: Option;
  isInputVisible: boolean;
}) => (
  <label
    className={clsx("manifestation-picker-card__option", {
      "manifestation-picker-card__option--hidden-input": !isInputVisible,
    })}
  >
    <input
      type="radio"
      className="manifestation-picker-card__radio"
      name="manifestation-picker-option"
      defaultChecked={option.isChecked}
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
