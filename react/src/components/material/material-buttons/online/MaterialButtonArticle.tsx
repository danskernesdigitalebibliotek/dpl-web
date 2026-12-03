import React, { FC } from "react";
import { useModalButtonHandler } from "../../../../core/utils/modal";
import { ButtonSize } from "../../../../core/utils/types/button";
import { useUrls } from "../../../../core/utils/url";
import { Button } from "../../../Buttons/Button";

export type MaterialButtonArticleProps = {
  label: string;
  modalId: string;
  size: ButtonSize;
  dataCy: string;
  trackOnlineView?: () => Promise<unknown>;
};

/** Opens an article modal, after signing the visitor in when needed. */
const MaterialButtonArticle: FC<MaterialButtonArticleProps> = ({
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
