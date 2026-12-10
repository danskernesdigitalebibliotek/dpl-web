import * as React from "react";
import { FC } from "react";
import { statistics } from "../../../../core/statistics/statistics";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { ButtonSize } from "../../../../core/utils/types/button";
import { type WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { WorkId } from "../../../../core/utils/types/ids";
import MaterialButtonOnlineDigitalArticle from "./MaterialButtonOnlineDigitalArticle";
import MaterialButtonOnlineExternal from "./MaterialButtonOnlineExternal";
import MaterialButtonOnlineRetrieverArticle from "./MaterialButtonOnlineRetrieverArticle";
import MaterialButtonsOnlineInternal from "./MaterialButtonsOnlineInternal";
import { isBlocked } from "../../../../core/utils/helpers/user";
import { usePatronData } from "../../../../core/utils/helpers/usePatronData";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";
import { OnlineButtonType } from "./resolveOnlineButtonType";

export interface MaterialButtonsOnlineProps {
  type: OnlineButtonType;
  records: readonly WorkRecord[];
  size?: ButtonSize;
  workId: WorkId;
  dataCy?: string;
  ariaLabelledBy?: string;
  isEditionPicker?: boolean;
}

const MaterialButtonsOnline: FC<MaterialButtonsOnlineProps> = ({
  type,
  records,
  size,
  workId,
  dataCy = "material-buttons-online",
  ariaLabelledBy,
  isEditionPicker = false
}) => {
  const { track } = useEventStatistics();
  const { data: userData } = usePatronData();
  // The article modals are only rendered for a patron who is not blocked, so
  // without this the button would be live with nothing behind it.
  const isUserBlocked = !!(userData?.patron && isBlocked(userData.patron));
  const trackOnlineView = () => {
    return track("click", {
      id: statistics.onlineReservation.id,
      name: statistics.onlineReservation.name,
      trackedData: workId
    });
  };

  switch (type.type) {
    case "internal":
      return (
        <MaterialButtonsOnlineInternal
          openModal
          size={size}
          loanableManifestation={type.loanableRecord}
          dataCy={`${dataCy}-internal`}
          workId={workId}
          isEditionPicker={isEditionPicker}
        />
      );

    case "external": {
      const { origin, url: externalUrl } = type.access;

      return (
        <MaterialButtonOnlineExternal
          externalUrl={externalUrl}
          origin={origin}
          size={size}
          trackOnlineView={trackOnlineView}
          records={records}
          dataCy={`${dataCy}-external`}
          ariaLabelledBy={ariaLabelledBy}
        />
      );
    }

    case "digital-article":
      if (isUserBlocked) {
        return <MaterialButtonUserBlocked size={size} dataCy={dataCy} />;
      }

      return (
        <MaterialButtonOnlineDigitalArticle
          pid={records[0].pid}
          size={size}
          dataCy={`${dataCy}-digital-article`}
        />
      );

    case "retriever-article":
      if (isUserBlocked) {
        return <MaterialButtonUserBlocked size={size} dataCy={dataCy} />;
      }

      return (
        <MaterialButtonOnlineRetrieverArticle
          size={size}
          records={records}
          trackOnlineView={trackOnlineView}
          dataCy={`${dataCy}-retriever-article`}
        />
      );
  }
};

export default MaterialButtonsOnline;
