import React, { FC } from "react";
import LocationIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/Location.svg";
import LoanHistoryIcon from "@danskernesdigitalebibliotek/dpl-design-system/build/icons/collection/LoanHistory.svg";
import { useText } from "../../core/utils/text";
import ReservationFormListItem from "./ReservationFormListItem";
import { AgencyBranch, PatronV5 } from "../../core/fbs/model";
import { useModalButtonHandler } from "../../core/utils/modal";
import {
  modalReservationFormId,
  ModalReservationFormTextType
} from "./forms/helper";
import NotificationListItems from "./NotificationListItems";
import { useConfig } from "../../core/utils/config";
import { getPreferredBranch, getNoInterestAfter } from "./helper";
import PickupModal from "./forms/PickupModal";
import NoInterestAfterModal from "./forms/NoInterestAfterModal";
import { Periods } from "./types";
import { RequestStatus } from "../../core/utils/types/request";

export interface UserListItemsProps {
  patron: PatronV5;
  branches: AgencyBranch[];
  selectedBranch: string | null;
  selectBranchHandler: (value: string) => void;
  selectedInterest: number | null;
  setSelectedInterest: (value: number) => void;
  whitelistBranches: AgencyBranch[];
  reservationStatus: RequestStatus;
}

const UserListItems: FC<UserListItemsProps> = ({
  patron,
  patron: { preferredPickupBranch },
  branches,
  selectedBranch,
  selectBranchHandler,
  selectedInterest,
  setSelectedInterest,
  whitelistBranches,
  reservationStatus
}) => {
  const t = useText();
  const config = useConfig();
  const interestPeriods = config<Periods>("interestPeriodsConfig", {
    transformer: "jsonParse"
  });

  const { open } = useModalButtonHandler();
  const openModal = (type: ModalReservationFormTextType) => () => {
    open(modalReservationFormId(type));
  };

  const interestPeriod = selectedInterest
    ? getNoInterestAfter(selectedInterest, interestPeriods, t)
    : getNoInterestAfter(
        Number(interestPeriods.defaultInterestPeriod.value),
        interestPeriods,
        t
      );

  const pickupBranch = selectedBranch
    ? getPreferredBranch(selectedBranch, branches)
    : getPreferredBranch(preferredPickupBranch, branches);

  return (
    <>
      {interestPeriods && (
        <>
          <ReservationFormListItem
            icon={LoanHistoryIcon}
            title={t("reservationDetailsNoInterestAfterTitleText")}
            text={interestPeriod}
            changeHandler={openModal("interestPeriod")}
            buttonAriaLabel={t("changeInterestPeriodText")}
          />
          <NoInterestAfterModal
            selectedInterest={
              selectedInterest ?? interestPeriods.defaultInterestPeriod.value
            }
            setSelectedInterest={setSelectedInterest}
            reservationStatus={reservationStatus}
          />
        </>
      )}
      {preferredPickupBranch && whitelistBranches && (
        <>
          <ReservationFormListItem
            icon={LocationIcon}
            title={t("reservationDetailsPickUpAtTitleText")}
            text={pickupBranch}
            changeHandler={openModal("pickup")}
            buttonAriaLabel={t("changePickupLocationText")}
          />
          <PickupModal
            branches={whitelistBranches}
            defaultBranch={selectedBranch ?? preferredPickupBranch}
            selectBranchHandler={selectBranchHandler}
            reservationStatus={reservationStatus}
          />
        </>
      )}
      <NotificationListItems patron={patron} />
    </>
  );
};

export default UserListItems;
