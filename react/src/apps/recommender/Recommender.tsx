import React, { FC } from "react";
import {
  sortByLoanDate,
  sortByReservationDate
} from "../../core/utils/helpers/general";
import { LoanType } from "../../core/utils/types/loan-type";
import { ReservationType } from "../../core/utils/types/reservation-type";
import InspirationRecommender from "./InspirationRecommender";
import RecommendList from "./RecommendList";
import useReservations from "../../core/utils/useReservations";
import useLoans from "../../core/utils/useLoans";

const Recommender: FC = () => {
  const {
    fbs: { loans: physicalLoans, isLoading: fbsLoansLoading }
  } = useLoans();

  const {
    fbs: {
      reservations: physicalReservations,
      isLoading: fbsReservationsLoading
    }
  } = useReservations();

  const loanForRecommender: LoanType | null =
    sortByLoanDate(physicalLoans).reverse()[0] ?? null;
  const reservationForRecommender: ReservationType | null =
    sortByReservationDate(physicalReservations).reverse()[0] ?? null;

  const stillLoading = fbsReservationsLoading || fbsLoansLoading;

  return (
    <div className="recommender recommender--padding-desktop recommender--triple-desktop">
      {loanForRecommender && loanForRecommender.faust && (
        <RecommendList
          titleKey="recommenderTitleLoansText"
          item={loanForRecommender}
          loanOrReservationFaust={loanForRecommender.faust}
        />
      )}
      {!loanForRecommender &&
        reservationForRecommender &&
        reservationForRecommender.faust && (
          <RecommendList
            titleKey="recommenderTitleReservationsText"
            item={reservationForRecommender}
            loanOrReservationFaust={reservationForRecommender.faust}
          />
        )}
      {!loanForRecommender && !reservationForRecommender && !stillLoading && (
        <InspirationRecommender />
      )}
    </div>
  );
};

export default Recommender;
