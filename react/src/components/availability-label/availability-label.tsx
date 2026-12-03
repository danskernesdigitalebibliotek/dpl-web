import React from "react";
import { AvailabilityV3 } from "../../core/fbs/model";
import { AvailabilitySource } from "../../core/utils/helpers/availability-source";
import { Loadable } from "../../core/utils/helpers/loadable";
import { useText } from "../../core/utils/text";
import { AvailabilityStatus } from "../../core/utils/types/availability-status";
import LinkNoStyle from "../atoms/links/LinkNoStyle";
import { getParentAvailabilityLabelClass } from "./helper";
import AvailabilityLabelInside from "./availability-label-inside";
import { useAvailabilityStatus } from "./useAvailabilityStatus";

export type AvailabilityLabelViewProps = {
  manifestText: string;
  status: AvailabilityStatus;
  selected?: boolean;
  url?: URL;
  handleSelectManifestation?: () => void;
  cursorPointer?: boolean;
  dataCy?: string;
  isVisualOnly?: boolean;
};

/** A material type label showing an availability that is already known. */
export const AvailabilityLabelView: React.FC<AvailabilityLabelViewProps> = ({
  manifestText,
  status,
  selected = false,
  url,
  handleSelectManifestation,
  cursorPointer = false,
  dataCy = "availability-label",
  isVisualOnly
}) => {
  const t = useText();
  const isLoading = status === "loading";
  const isAvailable = status === "available";

  const availabilityText = isAvailable
    ? t("availabilityAvailableText")
    : t("availabilityUnavailableText");

  const availabilityLabel = (
    <AvailabilityLabelInside
      selected={selected}
      isLoading={isLoading}
      isAvailable={isAvailable}
      manifestText={manifestText}
      availabilityText={availabilityText}
    />
  );

  const parentClass = getParentAvailabilityLabelClass({
    selected,
    cursorPointer
  });

  if (isVisualOnly) {
    return (
      <div className={parentClass} data-cy={dataCy}>
        {availabilityLabel}
      </div>
    );
  }

  if (url && !handleSelectManifestation) {
    return (
      <LinkNoStyle className={parentClass} url={url} data-cy={dataCy}>
        {availabilityLabel}
      </LinkNoStyle>
    );
  }

  return (
    <button
      className={parentClass}
      type="button"
      onClick={handleSelectManifestation}
      data-cy={dataCy}
      aria-pressed={selected}
    >
      {availabilityLabel}
    </button>
  );
};

export type AvailabilityLabelProps = Omit<
  AvailabilityLabelViewProps,
  "status"
> & {
  /** Who knows whether the material is available. */
  source: AvailabilitySource;
  /**
   * The FBS availability of the material, when the caller has already asked
   * for it. Without it a physical label asks on its own.
   */
  physicalAvailability?: Loadable<AvailabilityV3[]>;
};

/** A material type label that finds out the availability it shows. */
export const AvailabilityLabel: React.FC<AvailabilityLabelProps> = ({
  source,
  physicalAvailability,
  manifestText,
  selected,
  url,
  handleSelectManifestation,
  cursorPointer,
  dataCy,
  isVisualOnly
}) => {
  const status = useAvailabilityStatus({ source, physicalAvailability });

  return (
    <AvailabilityLabelView
      manifestText={manifestText}
      status={status}
      selected={selected}
      url={url}
      handleSelectManifestation={handleSelectManifestation}
      cursorPointer={cursorPointer}
      dataCy={dataCy}
      isVisualOnly={isVisualOnly}
    />
  );
};
