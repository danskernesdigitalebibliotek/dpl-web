import React, { FC } from "react";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { useConfig } from "../../../../core/utils/config";
import { ButtonSize } from "../../../../core/utils/types/button";
import {
  type WorkRecord,
  useIsResident
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useUrls } from "../../../../core/utils/url";
import { Button } from "../../../Buttons/Button";
import { retrieverModalId } from "../../retriever/RetrieverModal";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";

export interface MaterialButtonOnlineRetrieverArticleProps {
  size?: ButtonSize;
  records: readonly WorkRecord[];
  trackOnlineView: () => Promise<unknown>;
  dataCy?: string;
}

const MaterialButtonOnlineRetrieverArticle: FC<
  MaterialButtonOnlineRetrieverArticleProps
> = ({
  size,
  records,
  trackOnlineView,
  dataCy = "material-button-online-retriever-article"
}) => {
  const t = useText();
  const u = useUrls();
  const config = useConfig();
  const authUrl = u("authUrl");
  const siteAgencyId = config("agencyIdConfig");

  const { isLoading: isLoadingResidency, data: isUserResident } = useIsResident(
    siteAgencyId,
    { enabled: Boolean(siteAgencyId) }
  );
  const { openGuarded } = useModalButtonHandler();

  if (records.length < 1) {
    return null;
  }

  // Although we may be passed multiple records, there is only one button
  // and one Retriever article modal to open, as we only associate a singular article
  // with a given work as of now.
  const onClick = () => {
    openGuarded({
      authUrl,
      modalId: retrieverModalId(records[0].pid),
      trackOnlineView
    });
  };

  if (isLoadingResidency) {
    return <MaterialButtonLoading />;
  }

  if (isUserResident === false) {
    return (
      <MaterialButtonDisabled
        size={size}
        label={t("cantViewText")}
        reason={t("notLivingInMunicipalityText")}
      />
    );
  }

  return (
    <Button
      label={t("readArticleText")}
      buttonType="none"
      variant="filled"
      disabled={false}
      collapsible={false}
      size={size || "large"}
      onClick={onClick}
      dataCy={dataCy}
    />
  );
};

export default MaterialButtonOnlineRetrieverArticle;
