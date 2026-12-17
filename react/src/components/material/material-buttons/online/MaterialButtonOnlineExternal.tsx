import React, { FC } from "react";
import {
  ManifestationAccessUrlFragment as AccessUrl,
  ManifestationMaterialTypeFragment as MaterialType
} from "../../../../core/dbc-gateway/generated/graphql";
import { useProxyUrlGET } from "../../../../core/dpl-cms/dpl-cms";
import { getMaterialTypes } from "../../../../core/utils/helpers/general";
import { useText } from "../../../../core/utils/text";
import { ButtonSize } from "../../../../core/utils/types/button";
import { Manifestation } from "../../../../core/utils/types/entities";
import { ManifestationMaterialType } from "../../../../core/utils/types/material-type";
import LinkButton from "../../../Buttons/LinkButton";
import MaterialButtonLoading from "../generic/MaterialButtonLoading";

export interface MaterialButtonOnlineExternalProps {
  externalUrl: string;
  origin: string;
  size?: ButtonSize;
  trackOnlineView: () => Promise<unknown>;
  manifestations: Manifestation[];
  dataCy?: string;
  ariaLabelledBy: string;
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
  manifestations,
  dataCy = "material-button-online-external",
  ariaLabelledBy
}) => {
  const t = useText();
  const { data, error } = useProxyUrlGET(
    { url: externalUrl },
    {
      query: {
        // Once the proxy has given us a url there is nothing more to ask for.
        enabled: (query) =>
          externalUrl.length > 0 && !query.state.data?.data?.url
      }
    }
  );
  const proxiedUrl = data?.data?.url;
  const translatedUrl = new URL(proxiedUrl || externalUrl);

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

  if (!proxiedUrl && !error) {
    return <MaterialButtonLoading size={size || "large"} />;
  }

  return (
    <LinkButton
      url={translatedUrl}
      buttonType="external-link"
      variant="filled"
      size={size || "large"}
      iconClassNames="invert"
      trackClick={trackOnlineView}
      dataCy={dataCy}
      ariaLabelledBy={ariaLabelledBy}
    >
      {label(origin, getMaterialTypes(manifestations))}
    </LinkButton>
  );
};

export default MaterialButtonOnlineExternal;
