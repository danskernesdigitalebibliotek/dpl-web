import React, { FC } from "react";
import { ArticleAccess } from "../../../../core/utils/helpers/patron-session";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import { useUrls } from "../../../../core/utils/url";
import { Button } from "../../../Buttons/Button";
import MaterialButtonDisabled from "../generic/MaterialButtonDisabled";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import MaterialButtonUserBlocked from "../generic/MaterialButtonUserBlocked";

export type MaterialButtonArticleProps = OpenArticleButtonProps & {
  access: ArticleAccess;
  blockedDataCy: string;
};

/**
 * The button of an article. The article modals are only rendered for a
 * patron who has access, so anyone else gets a button that says why not.
 */
const MaterialButtonArticle: FC<MaterialButtonArticleProps> = ({
  access,
  label,
  modalId,
  size,
  dataCy,
  blockedDataCy,
  trackOnlineView
}) => {
  const t = useText();

  switch (access.kind) {
    case "loading":
      return <MaterialButtonLoading />;

    case "blocked":
      return <MaterialButtonUserBlocked size={size} dataCy={blockedDataCy} />;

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
        <OpenArticleButton
          label={label}
          modalId={modalId}
          size={size}
          dataCy={dataCy}
          trackOnlineView={trackOnlineView}
        />
      );
  }
};

type OpenArticleButtonProps = {
  label: string;
  modalId: string;
  size: ButtonSize;
  dataCy: string;
  trackOnlineView?: () => Promise<unknown>;
};

/** Opens an article modal, after signing the visitor in when needed. */
const OpenArticleButton: FC<OpenArticleButtonProps> = ({
  label,
  modalId,
  size,
  dataCy,
  trackOnlineView
}) => {
  const u = useUrls();
  const authUrl = u("authUrl");
  const { openGuarded } = useModalButtonHandler();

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
