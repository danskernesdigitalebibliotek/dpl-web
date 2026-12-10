import React, { useId, FC } from "react";
import type { WorkRecord } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { AvailabilityLabel } from "../availability-label/availability-label";
import { Cover } from "../cover/cover";
import { creatorsToString } from "../../core/utils/helpers/general";
import { useText } from "../../core/utils/text";
import MaterialDetailsList, { ListData } from "./MaterialDetailsList";
import MaterialButtons from "./material-buttons/MaterialButtons";
import { resolveMaterialButtonsType } from "./material-buttons/resolveMaterialButtonsType";
import MaterialUnavailableNotice from "./MaterialUnavailableNotice/MaterialUnavailableNotice";
import CopyLink from "../copy-link/CopyLink";
import MaterialContents from "./MaterialContents/MaterialContents";
import { UIMaterialMainfestationItem } from "./UIMaterialMainfestationItem";
import {
  FaustId,
  PublizonIdentifier,
  WorkId
} from "../../core/utils/types/ids";
import {
  getRecordAudience,
  getRecordContributors,
  getRecordLanguageCode,
  getRecordLanguages,
  getRecordNumberOfPages,
  getRecordTitle
} from "../../apps/material/details-list-data";
import {
  getCurrentUrlWithHash,
  createUrlHash,
  getIdFromUrlHash,
  HashPrefix
} from "../../core/utils/helpers/url";

export interface MaterialMainfestationItemProps {
  record: WorkRecord;
  workId: WorkId;
  isEditionPicker?: boolean;
}

const MaterialMainfestationItem: FC<MaterialMainfestationItemProps> = ({
  record,
  workId,
  isEditionPicker = false
}) => {
  const { pid } = record;
  const mainfestationTitleId = useId();
  const t = useText();
  const buttonsType = resolveMaterialButtonsType([record]);
  const faustId = record.faustId as FaustId;

  const detailsListData: ListData = [
    {
      label: t("detailsListTypeText"),
      value: record.materialType
    },
    {
      label: t("detailsListLanguageText"),
      value: getRecordLanguages(record)
    },
    {
      label: t("detailsListGenreAndFormText"),
      value: record.genreAndForm.join(" / ")
    },
    {
      label: t("detailsListContributorsText"),
      value: getRecordContributors(record)
    },
    {
      label: t("detailsListOriginalTitleText"),
      value: record.originalTitles.join(", ")
    },
    {
      label: t("detailsListIsbnText"),
      value: record.isbns[0] ?? ""
    },
    {
      label: t("detailsListEditionText"),
      value: record.edition ?? ""
    },
    {
      label: t("detailsListScopeText"),
      value: getRecordNumberOfPages(record)
    },
    {
      label: t("detailsListPublisherText"),
      value: record.publishers.join(" / ")
    },
    {
      label: t("detailsListAudienceText"),
      value: getRecordAudience(record, t)
    },
    {
      label: t("detailsListAuthorsText"),
      value: record.creators.join(", ")
    },
    {
      label: t("detailsListPhysicalDescriptionText"),
      value: record.physicalDescription ?? ""
    },
    {
      label: t("detailsListNotesText"),
      value: record.notes[0]?.join(", ") ?? ""
    },
    {
      label: t("detailsListSourceText"),
      value: [...record.source]
    }
  ];

  const detailsId = `material-details-${pid}`;
  const manifestationId = createUrlHash(HashPrefix.MANIFESTATION, pid);

  return (
    <UIMaterialMainfestationItem
      itemId={manifestationId}
      titleId={mainfestationTitleId}
      title={getRecordTitle(record)}
      languageCode={getRecordLanguageCode([record])}
      byText={t("materialHeaderAuthorByText")}
      author={creatorsToString([...record.creators], t)}
      publicationYear={record.publicationYearDisplay}
      detailsToggleText={t("detailsOfTheMaterialText")}
      detailsId={detailsId}
      initiallyOpen={getIdFromUrlHash(HashPrefix.MANIFESTATION) === pid}
      isEditionPicker={isEditionPicker}
      availabilityLabel={
        <AvailabilityLabel
          key={`${faustId}-material-manifestation-item`}
          manifestText={record.materialType}
          faustIds={[faustId]}
          identifier={record.publizonId as PublizonIdentifier | null}
          accessTypes={[...record.accessTypes] as AccessTypeCodeEnum[]}
          isVisualOnly
        />
      }
      cover={<Cover ids={[pid]} size="small" animate={false} />}
      details={
        <>
          <MaterialDetailsList
            id={detailsId}
            className="mt-24"
            data={detailsListData}
          />
          {record.contents.length > 0 && (
            <div className="mt-24">
              <MaterialContents contents={record.contents} />
            </div>
          )}
          <CopyLink
            label={t("copyLinkToEditionText")}
            url={getCurrentUrlWithHash(manifestationId)}
            className="mt-24 mb-24"
          />
        </>
      }
      buttons={
        buttonsType ? (
          <MaterialButtons
            type={buttonsType}
            isSpecificManifestation
            records={[record]}
            size="small"
            workId={workId}
            materialTitleId={mainfestationTitleId}
            isEditionPicker={isEditionPicker}
          />
        ) : (
          <MaterialUnavailableNotice variant="compact" />
        )
      }
    />
  );
};

export default MaterialMainfestationItem;
