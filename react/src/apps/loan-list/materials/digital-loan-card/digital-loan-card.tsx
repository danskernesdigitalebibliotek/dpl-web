import React, { FC } from "react";
import fetchMaterial, { MaterialProps } from "../utils/material-fetch-hoc";
import fetchDigitalMaterial from "../utils/digital-material-fetch-hoc";
import ListMaterialSkeleton from "../../../reservation-list/reservation-material/list-material-skeleton";
import { LoanType } from "../../../../core/utils/types/loan-type";
import { LoanId } from "../../../../core/utils/types/ids";
import StatusCircle from "../utils/status-circle";
import StatusBadge from "../utils/status-badge";
import LinkButton from "../../../../components/Buttons/LinkButton";
import PlayerButton from "../../../../components/reader-player/PlayerButton";
import { CoverDeprecated } from "../../../../components/cover/cover-deprecated";
import AuthorYear from "../../../../components/author-year/authorYear";
import { useText } from "../../../../core/utils/text";
import {
  formatDate,
  formatDateTimeUtc
} from "../../../../core/utils/helpers/date";
import { readerUrl } from "../../../../components/reader-player/helper";
import { useEventStatistics } from "../../../../core/statistics/useStatistics";
import { statistics } from "../../../../core/statistics/statistics";
import {
  getCurrentUrlWithHash,
  replaceCurrentLocation
} from "../../../../core/utils/helpers/url";
import { useScrollToLocation } from "../../../../core/utils/UseScrollToLocation";

export interface DigitalLoanCardProps {
  loan: LoanType;
  openLoanDetailsModal: (loan: LoanType) => void;
  onPlayDigital: (loan: LoanType) => void;
  loanId?: LoanId | null;
}

const DigitalLoanCard: FC<DigitalLoanCardProps & MaterialProps> = ({
  loan,
  material,
  openLoanDetailsModal,
  onPlayDigital,
  loanId
}) => {
  const {
    dueDate,
    loanDate,
    identifier,
    periodical,
    orderId,
    digitalProvider
  } = loan;
  const t = useText();
  const { track } = useEventStatistics();

  const readerPlayerType = material?.opensIn ?? null;
  const titleId = `${loanId || identifier}-title`;
  const openDetails = () => openLoanDetailsModal(loan);
  const {
    authorsShort,
    materialType,
    year,
    title,
    description,
    pid,
    series,
    lang
  } = material || {};
  const coverId = pid || identifier || "";

  // Coming back from the reader or player reloads the list too late for the
  // browser to restore the scroll position, so the url hash marks the loan.
  useScrollToLocation([material]);
  const rememberLoanInUrl = () =>
    replaceCurrentLocation(new URL(getCurrentUrlWithHash(titleId)));

  const renderPrimaryAction = () => {
    if (!orderId || !readerPlayerType) return null;
    if (readerPlayerType === "reader") {
      return (
        <LinkButton
          url={readerUrl(orderId, digitalProvider)}
          buttonType="none"
          variant="filled"
          size="small"
          dataCy="loan-list-reader-button"
          trackClick={() =>
            track("click", {
              id: statistics.publizonReadListen.id,
              name: statistics.publizonReadListen.name,
              trackedData: orderId
            })
          }
          onClick={rememberLoanInUrl}
        >
          {t("onlineMaterialReaderText", {
            placeholders: { "@materialType": material?.materialType || "" }
          })}
        </LinkButton>
      );
    }
    return (
      <PlayerButton
        orderId={orderId}
        provider={digitalProvider}
        label={t("onlineMaterialPlayerText", {
          placeholders: { "@materialType": material?.materialType || "" }
        })}
        size="small"
        dataCy="loan-list-player-button"
        trackClick={() =>
          track("click", {
            id: statistics.publizonReadListen.id,
            name: statistics.publizonReadListen.name,
            trackedData: orderId
          })
        }
        onNavigate={rememberLoanInUrl}
        // The list mounts the Publizon modal itself, one per open player.
        onPlayInModal={() => onPlayDigital(loan)}
      />
    );
  };

  if (!material) return null;

  return (
    <div
      className="list-reservation list-reservation--no-hover my-32"
      data-scroll-target={titleId}
    >
      <div className="list-reservation__material">
        <CoverDeprecated
          ids={[coverId]}
          idType={pid ? "pid" : "isbn"}
          size="small"
          animate={false}
          alt={description || ""}
        />
        <div className="list-reservation__information list-reservation__information--centered-about">
          <div>
            {materialType && (
              <div className="status-label status-label--outline">
                {materialType}
              </div>
            )}
          </div>
          <div className="list-reservation__about">
            <h3
              lang={lang || ""}
              className="list-reservation__title color-secondary-gray"
            >
              <span id={titleId} className="list-reservation__title__text">
                {title}
              </span>
            </h3>
            <p className="text-small-caption color-secondary-gray">
              <AuthorYear author={authorsShort || ""} year={year || ""} />
            </p>
            {periodical && (
              <p className="text-small-caption color-secondary-gray">
                {periodical}
              </p>
            )}
            {series && (
              <p className="text-small-caption color-secondary-gray">
                {series}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="list-reservation__status">
        {loanDate && dueDate && (
          <div className="list-reservation__counter">
            <StatusCircle loanDate={loanDate} dueDate={dueDate} />
          </div>
        )}
        <div className="list-reservation__deadline">
          {dueDate && (
            <StatusBadge
              showBadgeWithDueDate
              badgeDate={dueDate}
              dangerText={t("loanListStatusBadgeDangerText")}
              warningText={t("loanListStatusBadgeWarningText")}
            />
          )}
          {dueDate && (
            <p className="text-small-caption color-secondary-gray">
              {t("loanListToBeDeliveredDigitalMaterialText", {
                placeholders: {
                  "@date":
                    digitalProvider === "publizon"
                      ? formatDateTimeUtc(dueDate)
                      : formatDate(dueDate)
                }
              })}
            </p>
          )}
        </div>
        <div className="list-reservation__actions">
          {renderPrimaryAction()}
          <button
            type="button"
            data-cy="loan-list-loan-details-button"
            onClick={openDetails}
            className="link-tag text-small-caption"
          >
            {t("loanListLoanDetailsText")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default fetchDigitalMaterial(
  fetchMaterial(DigitalLoanCard, ListMaterialSkeleton),
  ListMaterialSkeleton
);
