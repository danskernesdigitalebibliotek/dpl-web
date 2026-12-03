import React, { FC } from "react";
import { statistics } from "../../../core/statistics/statistics";
import { useEventStatistics } from "../../../core/statistics/useStatistics";
import { MaterialActionOf } from "../../../core/utils/helpers/material-action";
import { getModalIdOfAction } from "../../../core/utils/helpers/modal-ids";
import {
  PatronSession,
  Residency,
  resolveArticleAccess
} from "../../../core/utils/helpers/patron-session";
import { AvailablePreparedMaterialAction } from "../../../core/utils/helpers/prepared-material-action";
import { useText } from "../../../core/utils/text";
import { WorkId } from "../../../core/utils/types/ids";
import MaterialButtonDisabled from "./generic/MaterialButtonDisabled";
import MaterialButtonLoading from "./generic/MaterialButtonLoading";
import MaterialButtonUserBlocked from "./generic/MaterialButtonUserBlocked";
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

  // The article modals are only rendered for a patron who has access, so
  // anyone else gets a button that says why not.
  const renderArticleButton = ({
    articleAction,
    label,
    kindDataCy,
    onOpen
  }: {
    articleAction: MaterialActionOf<
      "order-digital-article" | "read-retriever-article"
    >;
    label: string;
    kindDataCy: string;
    onOpen?: () => Promise<unknown>;
  }) => {
    const access = resolveArticleAccess({ session, residency });

    switch (access.kind) {
      case "loading":
        return <MaterialButtonLoading />;

      case "blocked":
        return <MaterialButtonUserBlocked size={size} dataCy={onlineDataCy} />;

      case "patron-unavailable":
        return <MaterialButtonDisabled label={t("cantViewText")} size={size} />;

      case "not-resident":
        return (
          <MaterialButtonDisabled
            label={t("cantViewText")}
            reason={t("notLivingInMunicipalityText")}
            size={size}
          />
        );

      case "sign-in-required":
      case "granted":
        return (
          <MaterialButtonArticle
            label={label}
            modalId={getModalIdOfAction(articleAction)}
            size={size}
            dataCy={`${onlineDataCy}-${kindDataCy}`}
            trackOnlineView={onOpen}
          />
        );
    }
  };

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
      return renderArticleButton({
        articleAction: action,
        label: t("orderDigitalCopyButtonText"),
        kindDataCy: "digital-article"
      });

    case "read-retriever-article":
      return renderArticleButton({
        articleAction: action,
        label: t("readArticleText"),
        kindDataCy: "retriever-article",
        onOpen: trackOnlineView
      });
  }
};

export default MaterialButtons;
