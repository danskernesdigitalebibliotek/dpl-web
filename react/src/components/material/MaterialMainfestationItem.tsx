import React, { useId, FC, useState } from "react";
import clsx from "clsx";
import ExpandIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/ExpandMore.svg";
import { AvailabilityV3 } from "../../core/fbs/model";
import { AvailabilityLabel } from "../availability-label/availability-label";
import { Cover } from "../cover/cover";
import {
  creatorsToString,
  flattenCreators
} from "../../core/utils/helpers/general";
import { useText } from "../../core/utils/text";
import MaterialDetailsList from "./MaterialDetailsList";
import { editionDetailsRows, getDetailsListData } from "./details-list-rows";
import MaterialButtons from "./material-buttons/MaterialButtons";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import CopyLink from "../copy-link/CopyLink";
import MaterialContents from "./MaterialContents/MaterialContents";
import { Manifestation } from "../../core/utils/types/entities";
import { WorkId } from "../../core/utils/types/ids";
import {
  getManifestationLanguageCode,
  getManifestationTitle
} from "../../core/utils/helpers/manifestation-fields";
import {
  getCurrentUrlWithHash,
  createUrlHash,
  HashPrefix
} from "../../core/utils/helpers/url";
import { getPrimaryMaterialType } from "../../core/utils/helpers/manifestation-material-type";
import { resolveAvailabilitySource } from "../../core/utils/helpers/availability-source";
import { Loadable } from "../../core/utils/helpers/loadable";
import { PatronSession } from "../../core/utils/helpers/patron-session";
import { PreparedMaterialAction } from "../../core/utils/helpers/prepared-material-action";
import { Residency } from "../../core/utils/usePatronSession";
import {
  MaterialButtonsPlacement,
  placementSettings
} from "./material-buttons/placement";

export type MaterialMainfestationItemProps = {
  manifestation: Manifestation;
  action: PreparedMaterialAction;
  placement: Exclude<MaterialButtonsPlacement, "header">;
  physicalAvailability: Loadable<AvailabilityV3[]>;
  session: PatronSession;
  residency: Residency;
  workId: WorkId;
  isInitiallyOpen: boolean;
};

/** One edition of a work: what it is, its details, and what can be done with it. */
const MaterialMainfestationItem: FC<MaterialMainfestationItemProps> = ({
  manifestation: { pid, creators, edition },
  manifestation,
  action,
  placement,
  physicalAvailability,
  session,
  residency,
  workId,
  isInitiallyOpen
}) => {
  const mainfestationTitleId = useId();
  const t = useText();
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);
  const author = creatorsToString(flattenCreators(creators), t);
  const languageCode = getManifestationLanguageCode([manifestation]);
  const materialType = getPrimaryMaterialType(manifestation) ?? "";
  const detailsListData = getDetailsListData(editionDetailsRows, {
    manifestation,
    t
  });
  const detailsId = `material-details-${pid}`;
  const manifestationId = createUrlHash(HashPrefix.MANIFESTATION, pid);

  return (
    <div
      className={clsx("material-manifestation-item", {
        "material-manifestation-item--no-side-margins":
          !placementSettings[placement].hasSideMargins
      })}
      id={manifestationId}
      data-scroll-target={manifestationId}
    >
      <div className="material-manifestation-item__availability">
        <AvailabilityLabel
          manifestText={materialType}
          source={resolveAvailabilitySource([manifestation])}
          physicalAvailability={physicalAvailability}
          isVisualOnly
        />
      </div>
      <div className="material-manifestation-item__cover">
        <Cover ids={[pid]} size="small" animate={false} />
      </div>
      <div className="material-manifestation-item__text">
        <h3
          lang={languageCode}
          id={mainfestationTitleId}
          className="material-manifestation-item__title text-header-h4"
        >
          {getManifestationTitle(manifestation)}
        </h3>
        <p className="text-small-caption">
          {t("materialHeaderAuthorByText")} {author}
          {edition?.publicationYear?.display &&
            ` (${edition.publicationYear.display})`}
        </p>

        <div
          className={`material-manifestation-item__details ${
            isOpen ? "expanded" : ""
          }`}
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          onKeyPress={() => {
            setIsOpen(!isOpen);
          }}
          role="button"
          tabIndex={0}
          aria-controls={detailsId}
          aria-expanded={isOpen}
        >
          <p className="link-tag text-small-caption">
            {t("detailsOfTheMaterialText")}
          </p>
          <img src={ExpandIcon} alt="" />
        </div>
        {isOpen && (
          <>
            <MaterialDetailsList
              id={detailsId}
              className="mt-24"
              data={detailsListData}
            />
            {manifestation.contents && (
              <div className="mt-24">
                <MaterialContents contents={manifestation.contents} />
              </div>
            )}
            <CopyLink
              label={t("copyLinkToEditionText")}
              url={getCurrentUrlWithHash(manifestationId)}
              className="mt-24 mb-24"
            />
          </>
        )}
      </div>
      <div className="material-manifestation-item__buttons">
        {action.kind === "unavailable" ? (
          <MaterialUnavailableNotice variant="compact" />
        ) : (
          <MaterialButtons
            action={action}
            placement={placement}
            session={session}
            residency={residency}
            workId={workId}
            materialTitleId={mainfestationTitleId}
          />
        )}
      </div>
    </div>
  );
};

export default MaterialMainfestationItem;
