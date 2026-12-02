import React, { FC } from "react";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import { useUrls } from "../../../../core/utils/url";
import { Residency } from "../../../../core/utils/usePatronSession";
import { Button } from "../../../Buttons/Button";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";

export type MaterialButtonArticleProps = {
  label: string;
  modalId: string;
  residency: Residency;
  size: ButtonSize;
  dataCy: string;
  trackOnlineView?: () => Promise<unknown>;
};

/**
 * Opens an article modal. Articles are only offered to patrons who live in
 * the library's municipality.
 */
const MaterialButtonArticle: FC<MaterialButtonArticleProps> = ({
  label,
  modalId,
  residency,
  size,
  dataCy,
  trackOnlineView
}) => {
  const t = useText();
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();

  if (residency === "loading") {
    return <MaterialButtonLoading />;
  }

  if (residency === "not-resident") {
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
      label={label}
      buttonType="none"
      variant="filled"
      disabled={false}
      collapsible={false}
      size={size}
      onClick={() => openGuarded({ authUrl, modalId, trackOnlineView })}
      dataCy={dataCy}
    />
  );
};

export default MaterialButtonArticle;
