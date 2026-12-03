import React, { FC } from "react";
import { statistics } from "../../../core/statistics/statistics";
import { useEventStatistics } from "../../../core/statistics/useStatistics";
import { getModalIdOfAction } from "../../../core/utils/helpers/modal-ids";
import {
  PatronSession,
  Residency,
  resolveArticleAccess
} from "../../../core/utils/helpers/patron-session";
import { AvailablePreparedMaterialAction } from "../../../core/utils/helpers/prepared-material-action";
import { useText } from "../../../core/utils/text";
import { WorkId } from "../../../core/utils/types/ids";
import MaterialButtonArticle from "./online/MaterialButtonArticle";
import MaterialButtonOnlineExternal from "./online/MaterialButtonOnlineExternal";
import MaterialButtonsOnlineInternal from "./online/MaterialButtonsOnlineInternal";
import MaterialButtonsPhysical from "./physical/MaterialButtonsPhysical";
import { MaterialButtonsPlacement, placementSettings } from "./placement";

export type MaterialButtonsProps = {
  action: AvailablePreparedMaterialAction;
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
  const { size, replacesOpenModals } = placementSettings[placement];
  const onlineDataCy = `${dataCy}-online`;
  const trackOnlineView = () =>
    track("click", {
      id: statistics.onlineReservation.id,
      name: statistics.onlineReservation.name,
      trackedData: workId
    });

  const articleAccess = resolveArticleAccess({ session, residency });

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
          mode={{
            kind: "opens-confirmation",
            modalId: getModalIdOfAction(action),
            replacesOpenModals
          }}
          size={size}
          loanableManifestation={action.loanableManifestation}
          dataCy={`${onlineDataCy}-internal`}
          workId={workId}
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

    case "order-digital-article":
      return (
        <MaterialButtonArticle
          access={articleAccess}
          label={t("orderDigitalCopyButtonText")}
          modalId={getModalIdOfAction(action)}
          size={size}
          dataCy={`${onlineDataCy}-digital-article`}
          blockedDataCy={onlineDataCy}
        />
      );

    case "read-retriever-article":
      return (
        <MaterialButtonArticle
          access={articleAccess}
          label={t("readArticleText")}
          modalId={getModalIdOfAction(action)}
          size={size}
          dataCy={`${onlineDataCy}-retriever-article`}
          blockedDataCy={onlineDataCy}
          trackOnlineView={trackOnlineView}
        />
      );
  }
};

export default MaterialButtons;
