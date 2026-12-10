import React, { FC, ReactNode, useState } from "react";
import clsx from "clsx";
import ExpandIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/ExpandMore.svg";

export type UIMaterialMainfestationItemProps = {
  itemId: string;
  titleId: string;
  title: string;
  /** Left out when the record has no single language. */
  languageCode: string | undefined;
  byText: string;
  author: string;
  publicationYear: string | null;
  detailsToggleText: string;
  detailsId: string;
  initiallyOpen: boolean;
  isEditionPicker: boolean;
  availabilityLabel: ReactNode;
  cover: ReactNode;
  details: ReactNode;
  buttons: ReactNode;
};

export const UIMaterialMainfestationItem: FC<
  UIMaterialMainfestationItemProps
> = ({
  itemId,
  titleId,
  title,
  languageCode,
  byText,
  author,
  publicationYear,
  detailsToggleText,
  detailsId,
  initiallyOpen,
  isEditionPicker,
  availabilityLabel,
  cover,
  details,
  buttons
}) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);

  return (
    <div
      className={clsx("material-manifestation-item", {
        "material-manifestation-item--no-side-margins": isEditionPicker
      })}
      id={itemId}
      data-scroll-target={itemId}
    >
      <div className="material-manifestation-item__availability">
        {availabilityLabel}
      </div>
      <div className="material-manifestation-item__cover">{cover}</div>
      <div className="material-manifestation-item__text">
        <h3
          lang={languageCode}
          id={titleId}
          className="material-manifestation-item__title text-header-h4"
        >
          {title}
        </h3>
        <p className="text-small-caption">
          {byText} {author}
          {publicationYear && ` (${publicationYear})`}
        </p>

        <div
          className={`material-manifestation-item__details ${
            isOpen ? "expanded" : ""
          }`}
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          onKeyPress={() => {
            setIsOpen(!isOpen);
          }}
          role="button"
          tabIndex={0}
          aria-controls={detailsId}
          aria-expanded={isOpen}
        >
          <p className="link-tag text-small-caption">{detailsToggleText}</p>
          <img src={ExpandIcon} alt="" />
        </div>
        {isOpen && details}
      </div>
      <div className="material-manifestation-item__buttons">{buttons}</div>
    </div>
  );
};
