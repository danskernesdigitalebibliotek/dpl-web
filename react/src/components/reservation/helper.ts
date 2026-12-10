import { UseTextFunction } from "../../core/utils/text";
import { AgencyBranch } from "../../core/fbs/model";
import {
  type BranchHoldings,
  type CreateReservationInput,
  type Patron,
  type WorkRecord
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { creatorsToString } from "../../core/utils/helpers/general";
import { newestFirst } from "../../core/utils/helpers/record";
import { PeriodicalEdition } from "../material/periodical/helper";
import { ModalReservationFormTextType } from "./forms/helper";
import invalidSwitchCase from "../../core/utils/helpers/invalid-switch-case";
import {
  FictionNonfictionCodeEnum,
  SubmitOrderStatusEnum
} from "../../core/dbc-gateway/generated/graphql";
import { Periods } from "./types";

export const isConfigValueOne = (configValue: string | undefined | string[]) =>
  configValue === "1";

// Interlibrary loan ("overbygningsmateriale") requires an email on the patron
// profile so the OpenOrder mutation's userMail field is populated. Submitting
// without one results in orders that the receiving library cannot fulfil.
export const canSubmitOpenOrderReservation = ({
  materialIsReservableFromAnotherLibrary,
  patron
}: {
  materialIsReservableFromAnotherLibrary: boolean;
  patron: Pick<Patron, "emailAddress"> | null | undefined;
}): boolean =>
  Boolean(
    materialIsReservableFromAnotherLibrary && patron && patron.emailAddress
  );

export const getPreferredBranch = (id: string, array: AgencyBranch[]) => {
  const locationItem = array.find((item) => item.branchId === id);
  return locationItem ? locationItem.title : id;
};

export const getNoInterestAfter = (
  days: number,
  interestPeriod: Periods,
  t: UseTextFunction
) => {
  const interestPeriodFound = interestPeriod.interestPeriods.find((period) => {
    return period.value.toString() === days.toString();
  });

  if (interestPeriodFound) {
    return interestPeriodFound.label;
  }
  return `${days} ${t("daysText")}`;
};

const isFiction = (record: WorkRecord) =>
  record.fictionNonfictionCode === FictionNonfictionCodeEnum.Fiction;

export const constructReservationData = ({
  records,
  selectedBranch,
  expiryDate,
  periodical
}: {
  records: readonly WorkRecord[];
  selectedBranch: string | null;
  expiryDate: string | null;
  periodical: PeriodicalEdition | null;
}): CreateReservationInput => ({
  records: records.map(({ faustId }) => ({
    recordId: faustId,
    ...(periodical
      ? {
          periodical: {
            volume: periodical.volume,
            volumeNumber: periodical.volumeNumber,
            volumeYear: periodical.volumeYear
          }
        }
      : {})
  })),
  ...(selectedBranch ? { pickupBranchId: selectedBranch } : {}),
  ...(expiryDate ? { expiryDate } : {})
});

export const getAuthorLine = (
  record: WorkRecord | undefined,
  t: UseTextFunction
) => {
  // The record may be undefined if it is retrieved from an array which might
  // be empty.
  if (record === undefined) {
    // This should never happen. Therefore, it’s not translated.
    return [t("materialHeaderAuthorByText"), "Unknown"].join(" ");
  }

  const publicationYear = record.publicationYearDisplay;
  const author = creatorsToString([...record.creators], t) || null;

  let year = "";
  if (publicationYear) {
    year = publicationYear;
  }
  if (isFiction(record)) {
    year = `(${t("materialHeaderAllEditionsText")})`;
  }
  return !author
    ? null
    : [t("materialHeaderAuthorByText"), author, year].join(" ");
};

export const getManifestationsToReserve = (
  reservableRecords: readonly WorkRecord[],
  isPeriodical?: boolean
): readonly WorkRecord[] => {
  if (isPeriodical) {
    // Specific issues of periodical works usually don't have multiple
    // manifestations - eg. there only is one version of Vogue January 2023.
    return reservableRecords;
  }
  if (!reservableRecords || reservableRecords.length < 1) {
    return [];
  }
  // Newer nonfiction-work's editions have updated more accurate content, so we
  // want to always reserve the latest edition.
  if (!isFiction(reservableRecords[0])) {
    return [newestFirst(reservableRecords)[0]];
  }
  // Fictional work editions don't change content, only appearance, and so we can
  // reserve whichever one of the reservable manifestations will be home soonest.
  return reservableRecords;
};

export const getReservationModalTypeTranslation = (
  name: ModalReservationFormTextType,
  type: "closeModalAriaLabelText" | "screenReaderModalDescriptionText"
) => {
  const isCloseModal = type === "closeModalAriaLabelText";
  switch (name) {
    case "sms":
      return isCloseModal
        ? "closeModalAriaLabelSmsText"
        : "screenReaderModalDescriptionSmsText";
    case "email":
      return isCloseModal
        ? "closeModalAriaLabelEmailText"
        : "screenReaderModalDescriptionEmailText";
    case "interestPeriod":
      return isCloseModal
        ? "closeModalAriaLabelInterestPeriodText"
        : "screenReaderModalDescriptionInterestPeriodText";
    case "pickup":
      return isCloseModal
        ? "closeModalAriaLabelPickupText"
        : "screenReaderModalDescriptionPickupText";
    default:
      return invalidSwitchCase<string>(name);
  }
};

export const consolidatedHoldings = (
  branchHoldings: readonly BranchHoldings[]
) => {
  const processedBranches = new Map<string, BranchHoldings>();

  branchHoldings.forEach((branch) => {
    const storedBranch = processedBranches.get(branch.branchId);
    processedBranches.set(
      branch.branchId,
      storedBranch
        ? {
            ...branch,
            materials: [...branch.materials, ...storedBranch.materials]
          }
        : branch
    );
  });

  return [...processedBranches.values()];
};

export const getInstantLoanBranchHoldings = (
  branchHoldings: readonly BranchHoldings[],
  whitelist: AgencyBranch[],
  instantLoanStrings: string[]
): BranchHoldings[] => {
  const whitelistBranchIds = whitelist.map(({ branchId }) => branchId);
  // 1. Filter holdings by branch on whitelist
  const filteredBranchHoldings = branchHoldings.filter(({ branchId }) =>
    whitelistBranchIds.includes(branchId)
  );
  // 2. Filter materials on holdings for instant loans / Filter holdings by empty materials (presence of instant loans)
  const filteredMaterials = consolidatedHoldings(filteredBranchHoldings)
    .map((branch) => {
      const filtered = branch.materials.filter(
        ({ materialGroupName, available }) => {
          // if a material group name contains any of the instant loan strings
          // and is available, it is an instant loan.
          return (
            instantLoanStrings.some(
              (instantLoanString) =>
                instantLoanString.trim() === materialGroupName?.trim()
            ) && available
          );
        }
      );

      return { ...branch, materials: filtered };
    })
    .filter(({ materials }) => materials.length > 0);

  // 4. Return filtered holdings
  return filteredMaterials;
};

export const getInstantLoanBranchHoldingsAboveThreshold = (
  instantLoanBranchHoldings: readonly BranchHoldings[],
  instantLoanThresholdConfig: string | null
) =>
  instantLoanBranchHoldings.filter(
    ({ materials }) =>
      materials.length >= Number(instantLoanThresholdConfig ?? 0)
  );

export const removePrefixFromBranchId = (branchId: string) => {
  const splitBranchId = branchId.split("-");
  return splitBranchId[1];
};

export const translateOpenOrderStatus = (
  status: SubmitOrderStatusEnum,
  t: UseTextFunction
) => {
  const statusTextMap = {
    [SubmitOrderStatusEnum.OwnedAccepted]: "openOrderStatusOwnedAcceptedText",
    [SubmitOrderStatusEnum.AuthenticationError]:
      "openOrderAuthenticationErrorText",
    [SubmitOrderStatusEnum.BorchkUserBlockedByAgency]:
      "openOrderUserBlockedByAgencyText",
    [SubmitOrderStatusEnum.BorchkUserNotVerified]:
      "openOrderUserNotVerifiedText",
    [SubmitOrderStatusEnum.BorchkUserNoLongerExistOnAgency]:
      "openOrderUserNoLongerExistOnAgencyText",
    [SubmitOrderStatusEnum.InvalidOrder]: "openOrderInvalidOrderText",
    [SubmitOrderStatusEnum.NotOwnedIllLoc]: "openOrderNotOwnedIllLocText",
    [SubmitOrderStatusEnum.NotOwnedNoIllLoc]: "openOrderNotOwnedNoIllLocText",
    [SubmitOrderStatusEnum.NotOwnedWrongIllMediumtype]:
      "openOrderNotOwnedWrongIllMediumtypeText",
    [SubmitOrderStatusEnum.NoServicerequester]:
      "openOrderNoServicerequesterText",
    [SubmitOrderStatusEnum.OrsError]: "openOrderOrsErrorText",
    [SubmitOrderStatusEnum.OwnedOwnCatalogue]: "openOrderOwnedOwnCatalogueText",
    [SubmitOrderStatusEnum.OwnedWrongMediumtype]:
      "openOrderOwnedWrongMediumtypeText",
    [SubmitOrderStatusEnum.ServiceUnavailable]:
      "openOrderServiceUnavailableText",
    [SubmitOrderStatusEnum.UnknownError]: "openOrderUnknownErrorText",
    [SubmitOrderStatusEnum.UnknownPickupagency]:
      "openOrderUnknownPickupagencyText",
    [SubmitOrderStatusEnum.UnknownUser]: "openOrderUnknownUserText",
    [SubmitOrderStatusEnum.ErrorMissingPincode]:
      "openOrderErrorMissingPincodeText"
  };

  return statusTextMap[status] ? t(statusTextMap[status]) : "";
};

export const getInputType = (type: ModalReservationFormTextType) => {
  switch (type) {
    case "email":
      return "email";
    case "sms":
      return "tel";
    default:
      return "text";
  }
};
