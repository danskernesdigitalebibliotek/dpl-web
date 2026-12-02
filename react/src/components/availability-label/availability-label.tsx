import React from "react";
import { useDeepCompareEffect } from "react-use";
import { useText } from "../../core/utils/text";
import LinkNoStyle from "../atoms/links/LinkNoStyle";
import { useCollectPageStatistics } from "../../core/statistics/useStatistics";
import { statistics } from "../../core/statistics/statistics";
import {
  getParentAvailabilityLabelClass,
  isArticleByLabelText
} from "./helper";
import AvailabilityLabelInside from "./availability-label-inside";
import { FaustId, PublizonIdentifier } from "../../core/utils/types/ids";
import useAvailabilityData from "./useAvailabilityData";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { AvailabilityStatus } from "../../core/utils/helpers/physical-reservation";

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
  const { collectPageStatistics } = useCollectPageStatistics();
  const t = useText();
  const isLoading = status === "loading";
  const isAvailable = status === "available";

  const availabilityText = isAvailable
    ? t("availabilityAvailableText")
    : t("availabilityUnavailableText");

  useDeepCompareEffect(() => {
    // Track material availability (status) if the button is active - also meaning
    // it is displayed on the material page and represent the active manifestation
    // material type
    if (selected && !isLoading) {
      collectPageStatistics({
        ...statistics.materialStatus,
        trackedData: availabilityText
      });
    }
  }, [
    availabilityText,
    collectPageStatistics,
    manifestText,
    isLoading,
    selected
  ]);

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
  accessTypes: AccessTypeCodeEnum[];
  faustIds: FaustId[];
  // The same identifier the loan buttons use, so both ask about the same
  // edition and share one request.
  identifier: PublizonIdentifier | null;
};

/** A material type label that asks for the availability it shows. */
export const AvailabilityLabel: React.FC<AvailabilityLabelProps> = ({
  accessTypes,
  faustIds,
  identifier,
  manifestText,
  selected,
  url,
  handleSelectManifestation,
  cursorPointer,
  dataCy,
  isVisualOnly
}) => {
  const { isLoading, isAvailable } = useAvailabilityData({
    accessTypes,
    faustIds,
    identifier,
    isArticle: isArticleByLabelText(manifestText)
  });

  const getStatus = (): AvailabilityStatus => {
    if (isLoading) return "loading";
    return isAvailable ? "available" : "unavailable";
  };

  return (
    <AvailabilityLabelView
      manifestText={manifestText}
      status={getStatus()}
      selected={selected}
      url={url}
      handleSelectManifestation={handleSelectManifestation}
      cursorPointer={cursorPointer}
      dataCy={dataCy}
      isVisualOnly={isVisualOnly}
    />
  );
};
