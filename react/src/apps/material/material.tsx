import CreateIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Create.svg";
import Receipt from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Receipt.svg";
import VariousIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Various.svg";
import React, { useEffect, useState } from "react";
import { useQueryState } from "nuqs";
import { useDeepCompareEffect, useUpdateEffect } from "react-use";
import {
  useWork,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import MaterialDescription from "../../components/material/MaterialDescription";
import MaterialDetailsList from "../../components/material/MaterialDetailsList";
import MaterialHeader from "../../components/material/MaterialHeader";
import MaterialMainfestationItem from "../../components/material/MaterialMainfestationItem";
import { MaterialReviews } from "../../components/material/MaterialReviews";
import MaterialSkeleton from "../../components/material/MaterialSkeleton";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import { statistics } from "../../core/statistics/statistics";
import {
  useCollectPageStatistics,
  usePageStatistics
} from "../../core/statistics/useStatistics";
import { getIdFromUrlHash, HashPrefix } from "../../core/utils/helpers/url";
import {
  getFaustIds,
  hasAccessType,
  isArticle
} from "../../core/utils/helpers/record";
import { usePatronData } from "../../core/utils/helpers/usePatronData";
import { useText } from "../../core/utils/text";
import { WorkId } from "../../core/utils/types/ids";
import { useEditionSwitch } from "../../core/utils/useEditionSwitch";
import { getDetailsListData } from "./details-list-data";
import MaterialDisclosure from "./MaterialDisclosure";
import ArticleModals from "./ArticleModals";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";
import OnlineInternalModal from "../../components/reservation/OnlineInternalModal";
import MaterialGridRelated from "../../components/material-grid-related/MaterialGridRelated";
import useAvailabilityData from "../../components/availability-label/useAvailabilityData";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { useScrollToLocation } from "../../core/utils/UseScrollToLocation";
import EditionSwitchModal from "../../components/reservation/EditionSwitchModal";

// Only a physical material with several editions gets one reservation modal
// for all of them; an article is reserved one edition at a time.
const isParallelReservation = (records: readonly WorkRecord[]) =>
  records.length > 1 &&
  hasAccessType("PHYSICAL", records) &&
  !isArticle(records);

export interface MaterialProps {
  wid: WorkId;
}

const Material: React.FC<MaterialProps> = ({ wid }) => {
  const t = useText();
  const [selectedPeriodical, setSelectedPeriodical] =
    useState<PeriodicalEdition | null>(null);
  const { data: work, isLoading } = useWork(wid);
  const { data: userData } = usePatronData();
  const { updatePageStatistics } = usePageStatistics();
  const { collectPageStatistics } = useCollectPageStatistics();
  // The material type shown, kept in the URL so a link opens the same one.
  const [type, setType] = useQueryState("type");
  const [disclosure] = useQueryState("disclosure");

  // The URL's type when the work has it, else the work's best one.
  const recordsByType = work?.recordsByMaterialType;
  const selectedType =
    type && recordsByType?.get(type)?.length ? type : work?.bestMaterialType;
  const selectedRecords =
    (selectedType && recordsByType?.get(selectedType)) || null;

  const { handleReserveFirstAvailable } = useEditionSwitch(selectedRecords);

  useEffect(() => {
    if (selectedType && selectedType !== type) setType(selectedType);
  }, [selectedType, type, setType]);

  useUpdateEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
  }, [selectedType, selectedPeriodical]);

  useDeepCompareEffect(() => {
    if (!work) return;
    if (work.genreAndForm.length) {
      collectPageStatistics({
        ...statistics.materialGenre,
        trackedData: work.genreAndForm.join(", ")
      });
    }
    if (work.languages.length) {
      collectPageStatistics({
        ...statistics.materialLanguage,
        trackedData: work.languages.map(({ name }) => name).join(", ")
      });
    }
    if (work.dk5) {
      collectPageStatistics({
        ...statistics.materialTopicNumber,
        trackedData: work.dk5.name
      });
    }
    collectPageStatistics({
      ...statistics.materialAudience,
      trackedData:
        work.bestRepresentation.audience.childrenOrAdults[0]?.name ||
        // This should never happen, so it's only for debugging.
        `No 'childrenOrAdults' data available for ${work.bestRepresentation.pid}`
    });
    if (work.fictionNonfiction) {
      collectPageStatistics({
        ...statistics.materialFictionNonFiction,
        trackedData: work.fictionNonfiction.name
      });
    }
    // In this case we only want to track once - on work data load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work?.id]);

  // We need availability in order to show availability text under action buttons
  const { isAvailable, isLoading: isAvailabilityLoading } = useAvailabilityData(
    {
      accessTypes: [AccessTypeCodeEnum.Physical, AccessTypeCodeEnum.Online],
      faustIds: selectedRecords ? getFaustIds(selectedRecords) : [],
      identifier: null, // Not needed.
      // "manifestText" is used inside the availability hook to check whether the material is an article
      // which we check inside shouldShowMaterialAvailabilityText() helper here.
      manifestText: "NOT AN ARTICLE",
      enabled: !!selectedRecords
    }
  );

  useScrollToLocation([work, isAvailabilityLoading]);

  if (isLoading || !work || !selectedRecords) {
    return <MaterialSkeleton />;
  }

  const disclosureOpen = {
    editions:
      disclosure === "editions" || !!getIdFromUrlHash(HashPrefix.MANIFESTATION),
    details: disclosure === "details"
  };
  const detailsListData = getDetailsListData({
    record: selectedRecords[0],
    work,
    t
  });

  return (
    <>
      <section className="material-page">
        <MaterialHeader
          work={work}
          selectedRecords={selectedRecords}
          onSelectRecords={(records) =>
            setType(records[0]?.materialType ?? null)
          }
          selectedPeriodical={selectedPeriodical}
          onSelectPeriodical={setSelectedPeriodical}
          isAvailable={isAvailable}
        >
          {work.records.map((record) => (
            <React.Fragment key={record.pid}>
              {record.hasAccessType("ONLINE") ? (
                <OnlineInternalModal workId={wid} record={record} />
              ) : (
                <ReservationFindOnShelfModals
                  patron={userData?.patron}
                  records={[record]}
                  selectedPeriodical={selectedPeriodical}
                  work={work}
                  setSelectedPeriodical={setSelectedPeriodical}
                />
              )}
              <ArticleModals
                patron={userData?.patron}
                record={record}
                workId={wid}
              />
            </React.Fragment>
          ))}
          {/* Only create a main version of "reservation" & "find on shelf" modal for physical materials with multiple editions.
        Online materials lead to external links, or to same modals as are created for singular editions. */}
          {isParallelReservation(selectedRecords) && (
            <ReservationFindOnShelfModals
              patron={userData?.patron}
              records={selectedRecords}
              selectedPeriodical={selectedPeriodical}
              work={work}
              setSelectedPeriodical={setSelectedPeriodical}
            />
          )}
          <EditionSwitchModal
            work={work}
            handleReserveFirstAvailable={handleReserveFirstAvailable}
          />
        </MaterialHeader>
        <MaterialDescription work={work} />
        <div className="disclosure-section">
          {/* Since we cannot trust the editions for global manifestations */}
          {/* we limit them to only occur if the loaded work is global */}
          {work.catalogue === "local" && (
            <MaterialDisclosure
              title={`${t("editionsText")} (${work.records.length})`}
              icon={VariousIcon}
              dataCy="material-editions-disclosure"
              open={disclosureOpen.editions}
            >
              <>
                {work.editions.map((record) => (
                  <MaterialMainfestationItem
                    key={record.pid}
                    record={record}
                    workId={wid}
                  />
                ))}
              </>
            </MaterialDisclosure>
          )}
          <MaterialDisclosure
            dataCy="material-details-disclosure"
            title={t("detailsText")}
            icon={Receipt}
            open={disclosureOpen.details}
          >
            <MaterialDetailsList
              id={`material-details-${wid}`}
              className="pl-80 pb-48"
              data={detailsListData}
            />
          </MaterialDisclosure>
          {work.reviewPids.length > 0 && (
            <MaterialDisclosure
              dataCy="material-reviews-disclosure"
              title={t("reviewsText")}
              icon={CreateIcon}
            >
              <MaterialReviews pids={[...work.reviewPids]} />
            </MaterialDisclosure>
          )}
        </div>
      </section>
      <section>
        <MaterialGridRelated work={work} />
      </section>
    </>
  );
};

export default Material;
