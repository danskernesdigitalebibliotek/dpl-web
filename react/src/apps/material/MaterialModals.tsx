import React, { FC } from "react";
import OnlineInternalModal from "../../components/reservation/OnlineInternalModal";
import EditionSwitchModal from "../../components/reservation/EditionSwitchModal";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { PatronV5 } from "../../core/fbs/model";
import { hasCorrectAccessType } from "../../core/utils/helpers/manifestation-access";
import { Manifestation, Work } from "../../core/utils/types/entities";
import ArticleModals from "./ArticleModals";
import { isParallelReservation } from "./helper";
import ReservationFindOnShelfModals from "./ReservationFindOnShelfModals";

type MaterialModalsProps = {
  work: Work;
  selectedManifestations: Manifestation[];
  patron: PatronV5 | undefined;
  selectedPeriodical: PeriodicalEdition | null;
  setSelectedPeriodical: (selectedPeriodical: PeriodicalEdition) => void;
  handleReserveFirstAvailable: () => void;
};

/** Every modal the buttons on the material page can open. */
const MaterialModals: FC<MaterialModalsProps> = ({
  work,
  selectedManifestations,
  patron,
  selectedPeriodical,
  setSelectedPeriodical,
  handleReserveFirstAvailable
}) => {
  const { workId } = work;

  return (
    <>
      {work.manifestations.all.map((manifestation) => (
        <React.Fragment key={manifestation.pid}>
          {hasCorrectAccessType(AccessTypeCodeEnum.Online, [manifestation]) ? (
            <OnlineInternalModal
              workId={workId}
              manifestation={manifestation}
            />
          ) : (
            <ReservationFindOnShelfModals
              patron={patron}
              manifestations={[manifestation]}
              selectedPeriodical={selectedPeriodical}
              work={work}
              setSelectedPeriodical={setSelectedPeriodical}
            />
          )}
          <ArticleModals
            patron={patron}
            manifestation={manifestation}
            workId={workId}
          />
        </React.Fragment>
      ))}
      {/* A reservation across all editions of the selected material type
          needs modals of its own, next to the ones for each edition. */}
      {isParallelReservation(selectedManifestations) && (
        <ReservationFindOnShelfModals
          patron={patron}
          manifestations={selectedManifestations}
          selectedPeriodical={selectedPeriodical}
          work={work}
          setSelectedPeriodical={setSelectedPeriodical}
        />
      )}
      <EditionSwitchModal
        work={work}
        workId={workId}
        handleReserveFirstAvailable={handleReserveFirstAvailable}
      />
    </>
  );
};

export default MaterialModals;
