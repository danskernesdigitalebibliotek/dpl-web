import React, { FC } from "react";
import { useIsResident } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import { Pid } from "../../../../core/utils/types/ids";
import { useUrls } from "../../../../core/utils/url";
import { Button } from "../../../Buttons/Button";
import { createDigitalModalId } from "../../digital-modal/helper";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import { useConfig } from "../../../../core/utils/config";

export interface MaterialButtonOnlineDigitalArticleProps {
  pid: Pid;
  size?: ButtonSize;
  dataCy?: string;
}

const MaterialButtonOnlineDigitalArticle: FC<
  MaterialButtonOnlineDigitalArticleProps
> = ({ pid, size, dataCy = "material-button-online-digital-article" }) => {
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");
  const config = useConfig();
  const siteAgencyId = config("agencyIdConfig");

  const { isLoading, data: isUserResident } = useIsResident(siteAgencyId);

  const { openGuarded } = useModalButtonHandler();

  const onClick = () => {
    openGuarded({
      authUrl,
      modalId: createDigitalModalId(pid)
    });
  };

  if (isLoading) {
    return <MaterialButtonLoading />;
  }

  if (isUserResident === false) {
    return (
      <MaterialButtonDisabled
        label={t("cantViewText")}
        reason={t("notLivingInMunicipalityText")}
        size={size}
      />
    );
  }

  return (
    <Button
      label={t("orderDigitalCopyButtonText")}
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

export default MaterialButtonOnlineDigitalArticle;
