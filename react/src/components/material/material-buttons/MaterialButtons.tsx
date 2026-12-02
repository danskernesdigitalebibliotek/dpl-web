import React, { FC } from "react";
import { statistics } from "../../../core/statistics/statistics";
import { useEventStatistics } from "../../../core/statistics/useStatistics";
import {
  digitalArticleModalId,
  retrieverModalId
} from "../../../core/utils/helpers/modal-ids";
import { PreparedMaterialAction } from "../../../core/utils/helpers/physical-reservation";
import { useText } from "../../../core/utils/text";
import { WorkId } from "../../../core/utils/types/ids";
import {
  isPatronBlocked,
  PatronSession,
  Residency
} from "../../../core/utils/usePatronSession";
import MaterialButtonUserBlocked from "./generic/MaterialButtonUserBlocked";
import MaterialButtonArticle from "./online/MaterialButtonArticle";
import MaterialButtonOnlineExternal from "./online/MaterialButtonOnlineExternal";
import MaterialButtonsOnlineInternal from "./online/MaterialButtonsOnlineInternal";
import MaterialButtonsPhysical from "./physical/MaterialButtonsPhysical";
import { MaterialButtonsPlacement, placementSettings } from "./placement";

export type MaterialButtonsProps = {
  action: PreparedMaterialAction;
  placement: MaterialButtonsPlacement;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  dataCy?: string;
  materialTitleId: string;
};

/** The buttons that carry out a material action. */
const MaterialButtons: FC<MaterialButtonsProps> = ({
  action,
  placement,
  session,
  residency,
  workId,
  dataCy = "material-buttons",
  materialTitleId
}) => {
  const t = useText();
  const { track } = useEventStatistics();
  const { size } = placementSettings[placement];
  const onlineDataCy = `${dataCy}-online`;
  const trackOnlineView = () =>
    track("click", {
      id: statistics.onlineReservation.id,
      name: statistics.onlineReservation.name,
      trackedData: workId
    });

  switch (action.kind) {
    case "reserve-physical":
      return (
        <MaterialButtonsPhysical
          action={action}
          placement={placement}
          session={session}
          workId={workId}
          dataCy={dataCy}
        />
      );

    case "loan-digital":
      return (
        <MaterialButtonsOnlineInternal
          openModal
          size={size}
          loanableManifestation={action.loanableManifestation}
          dataCy={`${onlineDataCy}-internal`}
          workId={workId}
          isEditionPicker={placement === "edition-picker"}
        />
      );

    case "open-external-link":
      return (
        <MaterialButtonOnlineExternal
          externalUrl={action.access.url}
          origin={action.access.origin}
          size={size}
          trackOnlineView={trackOnlineView}
          manifestations={action.manifestations}
          dataCy={`${onlineDataCy}-external`}
          ariaLabelledBy={materialTitleId}
        />
      );

    // The article modals are only rendered for a patron who is not blocked,
    // so a blocked patron gets a button that says so instead.
    case "order-digital-article":
      if (isPatronBlocked(session)) {
        return <MaterialButtonUserBlocked size={size} dataCy={onlineDataCy} />;
      }

      return (
        <MaterialButtonArticle
          label={t("orderDigitalCopyButtonText")}
          modalId={digitalArticleModalId(action.manifestation.pid)}
          residency={residency}
          size={size}
          dataCy={`${onlineDataCy}-digital-article`}
        />
      );

    case "read-retriever-article":
      if (isPatronBlocked(session)) {
        return <MaterialButtonUserBlocked size={size} dataCy={onlineDataCy} />;
      }

      return (
        <MaterialButtonArticle
          label={t("readArticleText")}
          modalId={retrieverModalId(action.manifestation.pid)}
          residency={residency}
          size={size}
          dataCy={`${onlineDataCy}-retriever-article`}
          trackOnlineView={trackOnlineView}
        />
      );
  }
};

export default MaterialButtons;
