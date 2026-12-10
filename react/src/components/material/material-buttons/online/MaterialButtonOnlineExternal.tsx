import React, { FC } from "react";
import {
  AccessUrl,
  MaterialType
} from "../../../../core/dbc-gateway/generated/graphql";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import {
  type WorkRecord,
  useProxiedUrl
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { ManifestationMaterialType } from "../../../../core/utils/types/material-type";
import LinkButton from "../../../Buttons/LinkButton";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";
import { getMaterialTypesOfRecords } from "../../helper";

export interface MaterialButtonOnlineExternalProps {
  externalUrl: string;
  origin: string;
  size?: ButtonSize;
  trackOnlineView: () => Promise<unknown>;
  records: readonly WorkRecord[];
  dataCy?: string;
  ariaLabelledBy?: string;
}

export const getOnlineMaterialType = (
  sourceName: AccessUrl["origin"],
  materialTypes: MaterialType["materialTypeSpecific"]["display"][]
) => {
  if (sourceName.toLowerCase().includes("filmstriben")) {
    return "emovie";
  }
  if (
    materialTypes.find((element) =>
      element.toLowerCase().includes(ManifestationMaterialType.audioBookGeneric)
    )
  ) {
    return "audiobook";
  }
  return "unknown";
};

const MaterialButtonOnlineExternal: FC<MaterialButtonOnlineExternalProps> = ({
  externalUrl = "",
  origin,
  size,
  trackOnlineView,
  records,
  dataCy = "material-button-online-external",
  ariaLabelledBy
}) => {
  const t = useText();
  // A failed lookup falls back to the url as it is.
  const { data: proxiedUrl, isPending } = useProxiedUrl(externalUrl, {
    enabled: externalUrl.length > 0,
    throwOnError: false
  });

  const label = (
    sourceName: AccessUrl["origin"],
    materialTypes: MaterialType["materialTypeSpecific"]["display"][]
  ) => {
    const onlineMaterialType = getOnlineMaterialType(sourceName, materialTypes);
    switch (onlineMaterialType) {
      case "emovie":
        return t("goToText", { placeholders: { "@source": "filmstriben" } });
      case "audiobook":
        return t("listenOnlineText");
      default:
        return t("seeOnlineText");
    }
  };

  if (isPending) {
    return <MaterialButtonLoading size={size || "large"} />;
  }

  return (
    <LinkButton
      url={new URL(proxiedUrl || externalUrl)}
      buttonType="external-link"
      variant="filled"
      size={size || "large"}
      iconClassNames="invert"
      trackClick={trackOnlineView}
      dataCy={dataCy}
      ariaLabelledBy={ariaLabelledBy}
    >
      {label(origin, getMaterialTypesOfRecords(records))}
    </LinkButton>
  );
};

export default MaterialButtonOnlineExternal;
