import React, { ReactNode } from "react";

type UIMaterialHeaderProps = {
  cover: ReactNode;
  favourite: ReactNode;
  headerText: ReactNode;
  unavailableNotice: ReactNode;
} & (
  | // Global works are not in the library's own catalogue, so they can
    // neither be reserved nor loaned here. They only get the notice.
    { kind: "global" }
  | {
      kind: "local";
      availabilityLabels: ReactNode;
      periodical: ReactNode;
      // Null when nothing can be done with the material: the notice shows.
      buttons: ReactNode | null;
      availabilityText: ReactNode;
      children: ReactNode;
    }
);

const UIMaterialHeader: React.FC<UIMaterialHeaderProps> = (props) => {
  const { cover, favourite, headerText, unavailableNotice } = props;
  const materialUnavailableNotice = (
    <div className="material-header__button">{unavailableNotice}</div>
  );

  return (
    <header className="border-bottom">
      <div className="material-header">
        <div className="material-header__cover">{cover}</div>
        <div
          data-cy="material-header-content"
          className="material-header__content"
        >
          {favourite}
          {headerText}
          <div className="material-header__availability-label">
            {props.kind === "local" && props.availabilityLabels}
          </div>
          {props.kind === "global" && materialUnavailableNotice}
          {props.kind === "local" && (
            <>
              {props.periodical}
              {props.buttons ? (
                <div className="material-header__button">{props.buttons}</div>
              ) : (
                materialUnavailableNotice
              )}
              {props.availabilityText}
              {props.children}
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default UIMaterialHeader;
