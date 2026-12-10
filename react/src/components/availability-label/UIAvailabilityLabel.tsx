import React from "react";
import LinkNoStyle from "../atoms/links/LinkNoStyle";
import { getParentAvailabilityLabelClass } from "./helper";
import AvailabilityLabelInside from "./availability-label-inside";

// What the label does when clicked: nothing, follow a link or call back.
export type UIAvailabilityLabelAction =
  | { kind: "visual" }
  | { kind: "link"; url: URL }
  | { kind: "button"; onClick?: () => void };

export type UIAvailabilityLabelProps = {
  manifestText: string;
  availabilityText: string;
  isLoading: boolean;
  isAvailable: boolean;
  selected: boolean;
  cursorPointer: boolean;
  dataCy: string;
  action: UIAvailabilityLabelAction;
};

export const UIAvailabilityLabel: React.FC<UIAvailabilityLabelProps> = ({
  manifestText,
  availabilityText,
  isLoading,
  isAvailable,
  selected,
  cursorPointer,
  dataCy,
  action
}) => {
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

  switch (action.kind) {
    case "visual":
      return (
        <div className={parentClass} data-cy={dataCy}>
          {availabilityLabel}
        </div>
      );
    case "link":
      return (
        <LinkNoStyle className={parentClass} url={action.url} data-cy={dataCy}>
          {availabilityLabel}
        </LinkNoStyle>
      );
    case "button":
      return (
        <button
          className={parentClass}
          type="button"
          onClick={action.onClick}
          data-cy={dataCy}
          aria-pressed={selected}
        >
          {availabilityLabel}
        </button>
      );
  }
};
