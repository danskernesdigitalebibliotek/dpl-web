import React, { useState, FC, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  getAmountOfRenewableLoans,
  getDueDatesLoan,
  getScrollClass,
  sortByDueDate
} from "../../../core/utils/helpers/general";
import {
  getFromUrlHash,
  getUrlQueryParam
} from "../../../core/utils/helpers/url";
import { useText } from "../../../core/utils/text";
import {
  useModalButtonHandler,
  ModalIdsProps
} from "../../../core/utils/modal";
import List from "./list";
import { isLoanType, LoanType } from "../../../core/utils/types/loan-type";
import { ListView } from "../../../core/utils/types/list-view";
import EmptyList from "../../../components/empty-list/empty-list";
import ToggleListViewButtons from "./ToggleListViewButtons";
import ListHeader from "./ListHeader";
import {
  loansAreEmpty,
  removeLoansWithDuplicateDueDate,
  getFromListByKey
} from "../utils/helpers";
import MaterialDetails from "../modal/material-details";
import MaterialDetailsModal, {
  loanDetailsModalId
} from "../modal/material-details-modal";
import {
  getDetailsModalId,
  containsDueDateModalQueryParam,
  dateFromDueDateModalQueryParam,
  constructModalId,
  getModalIds
} from "../../../core/utils/helpers/modal-helpers";
import LoansGroupModal from "../../../components/GroupModal/LoansGroupModal";
import SimpleModalHeader from "../../../components/GroupModal/SimpleModalHeader";
import StatusCircleModalHeader from "../../../components/GroupModal/StatusCircleModalHeader";
import StatusCircle from "../materials/utils/status-circle";
import { formatDate, getMonthAgoDate } from "../../../core/utils/helpers/date";
import useLoans from "../../../core/utils/useLoans";
import LoanListSkeleton from "./loan-list-skeleton";

interface LoanListProps {
  pageSize: number;
}

// Loan details and due date modals can be opened by a link to the page.
const getModalFromUrl = () => {
  const modalUrlParam = getUrlQueryParam("modal");
  const loanDetails = getModalIds().loanDetails as string;
  return {
    loanId:
      modalUrlParam && modalUrlParam.includes(loanDetails)
        ? getDetailsModalId(modalUrlParam, loanDetails)
        : "",
    dueDate:
      modalUrlParam && containsDueDateModalQueryParam(modalUrlParam)
        ? dateFromDueDateModalQueryParam(modalUrlParam)
        : undefined
  };
};

const LoanList: FC<LoanListProps> = ({ pageSize }) => {
  const { modalIds } = useSelector((s: ModalIdsProps) => s.modal);
  const { open } = useModalButtonHandler();
  const { allLoansId, dueDateModal } = getModalIds();
  const t = useText();
  const [view, setView] = useState<ListView>("list");
  const [selectedDueDate, setSelectedDueDate] = useState<string | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<LoanType | null>(null);
  const {
    all: { isLoading },
    fbs: { loans: fbsLoans, isLoading: isLoadingFbs },
    digital: { loans: digitalLoans, isLoading: isLoadingDigital }
  } = useLoans();
  const loansPhysical = sortByDueDate(fbsLoans);
  const loansDigital = sortByDueDate(digitalLoans);
  const stackedMaterialsDueDatesFbs = getDueDatesLoan(loansPhysical);
  // A modal opened from the URL takes precedence over the one last clicked.
  const modalFromUrl = getModalFromUrl();
  const loanFromUrl = modalFromUrl.loanId
    ? [
        ...getFromListByKey(loansPhysical, "loanId", modalFromUrl.loanId),
        ...getFromListByKey(loansDigital, "identifier", modalFromUrl.loanId)
      ]
        .filter(isLoanType)
        .at(0)
    : undefined;
  const modalLoan = loanFromUrl ?? selectedLoan;
  const dueDate =
    modalFromUrl.dueDate !== undefined ? modalFromUrl.dueDate : selectedDueDate;
  const openLoanDetailsModal = useCallback(
    (loan: LoanType) => {
      setSelectedLoan(loan);
      open(loanDetailsModalId(loan));
    },
    [open]
  );

  const openDueDateModal = useCallback(
    (dueDateInput: string) => {
      setSelectedDueDate(dueDateInput);
      open(constructModalId(dueDateModal as string, [dueDateInput]));
    },
    [dueDateModal, open]
  );

  const openRenewLoansModal = useCallback(() => {
    setSelectedDueDate(null);
    open(allLoansId as string);
  }, [allLoansId, open]);

  // Coming back to a loan (see DigitalLoanCard) waits for both lists: physical
  // loans render above the digital ones and would push the loan away.
  const shouldShowSkeletons = getFromUrlHash()
    ? isLoading
    : isLoadingFbs &&
      isLoadingDigital &&
      loansPhysical.length === 0 &&
      loansDigital.length === 0;

  return (
    <>
      <div className={`loan-list-page ${getScrollClass(modalIds)}`}>
        <h1 className="text-header-h1 my-32">{t("loanListTitleText")}</h1>
        {shouldShowSkeletons && <LoanListSkeleton />}

        {!shouldShowSkeletons &&
          (!loansAreEmpty(loansPhysical) || !loansAreEmpty(loansDigital)) && (
            <>
              {loansPhysical && (
                <List
                  pageSize={pageSize}
                  emptyListLabel={t("loanListPhysicalLoansEmptyListText")}
                  loans={loansPhysical}
                  dueDates={stackedMaterialsDueDatesFbs}
                  view={view}
                  openLoanDetailsModal={openLoanDetailsModal}
                  openDueDateModal={openDueDateModal}
                >
                  <ListHeader
                    header={t("loanListPhysicalLoansTitleText")}
                    amount={loansPhysical.length}
                  >
                    <ToggleListViewButtons
                      disableRenewLoansButton={
                        getAmountOfRenewableLoans(loansPhysical) === 0
                      }
                      view={view}
                      setView={setView}
                      loans={loansPhysical}
                      pageSize={pageSize}
                      openRenewLoansModal={openRenewLoansModal}
                    />
                  </ListHeader>
                </List>
              )}
              {loansDigital && (
                <List
                  pageSize={pageSize}
                  emptyListLabel={t("loanListDigitalLoansEmptyListText")}
                  loans={loansDigital}
                  view="list"
                  openLoanDetailsModal={openLoanDetailsModal}
                  openDueDateModal={openDueDateModal}
                >
                  <ListHeader
                    header={t("loanListDigitalLoansTitleText")}
                    amount={loansDigital.length}
                  />
                </List>
              )}
            </>
          )}

        {!isLoading &&
          loansAreEmpty(loansPhysical) &&
          loansAreEmpty(loansDigital) && (
            <EmptyList
              classNames="mt-24"
              emptyListText={t("loanListDigitalPhysicalLoansEmptyListText")}
            />
          )}
      </div>
      {/* modals below, the reason they are located here is that if they are nested
      within the components, it is not possible to hide the loan list when a modal is present
      which is necessary to comply with WCAG (so the screen readers cannot "catch" focusable html
      elements below the modal) */}
      {modalLoan && (
        <MaterialDetailsModal modalId={loanDetailsModalId(modalLoan)}>
          <MaterialDetails
            item={modalLoan}
            loan={modalLoan as LoanType}
            modalId={loanDetailsModalId(modalLoan)}
          />
        </MaterialDetailsModal>
      )}
      {loansPhysical && (
        <LoansGroupModal
          pageSize={pageSize}
          openDetailsModal={openLoanDetailsModal}
          dueDate={dueDate}
          loansModal={
            dueDate
              ? removeLoansWithDuplicateDueDate(dueDate, loansPhysical)
              : loansPhysical
          }
        >
          {dueDate && (
            //  So, in the scenario where there are mixed loans, the design is challenged
            //  Therefore it was decided that the loandate for all the materials are "a month ago"
            <StatusCircleModalHeader
              header={t("groupModalDueDateHeaderText", {
                placeholders: { "@date": formatDate(dueDate) }
              })}
              dueDate={dueDate}
              statusCircleComponent={
                <StatusCircle loanDate={getMonthAgoDate()} dueDate={dueDate} />
              }
            />
          )}
          {!dueDate && <SimpleModalHeader header={t("groupModalHeaderText")} />}
        </LoansGroupModal>
      )}
    </>
  );
};

export default LoanList;
