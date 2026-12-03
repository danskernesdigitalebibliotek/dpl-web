import React, { FC, ReactNode } from "react";
import { getAllPids } from "../../core/utils/helpers/general";
import { getManifestationLanguageCode } from "../../core/utils/helpers/manifestation-fields";
import { getWorkTitle } from "../../core/utils/helpers/work";
import { Manifestation, Work } from "../../core/utils/types/entities";
import ButtonFavourite from "../button-favourite/button-favourite";
import { useAddFavorite } from "../button-favourite/useAddFavorite";
import { Cover } from "../cover/cover";
import MaterialHeaderText from "./MaterialHeaderText";

type MaterialHeaderProps = {
  work: Work;
  selectedManifestations: Manifestation[];
  materialTitleId: string;
  availabilityLabels: ReactNode;
  children: ReactNode;
};

/**
 * The top of the material page: cover, title and creators, with room for the
 * material type labels and for whatever can be done with the material.
 */
const MaterialHeader: FC<MaterialHeaderProps> = ({
  work,
  selectedManifestations,
  materialTitleId,
  availabilityLabels,
  children
}) => {
  const {
    creators,
    manifestations: { bestRepresentation },
    workId
  } = work;
  const addToListRequest = useAddFavorite({ app: "material" });
  const title = getWorkTitle(work);
  const coverPids = getAllPids(selectedManifestations);
  const languageCode = getManifestationLanguageCode(selectedManifestations);

  return (
    <header className="border-bottom">
      <div className="material-header">
        <div className="material-header__cover">
          <Cover
            ids={coverPids}
            bestRepresentation={bestRepresentation}
            size="large"
            displaySize="xlarge"
            animate
            shadow="small"
          />
        </div>
        <div
          data-cy="material-header-content"
          className="material-header__content"
        >
          <ButtonFavourite
            title={title}
            id={workId}
            addToListRequest={addToListRequest}
          />
          <MaterialHeaderText
            title={title}
            creators={creators}
            languageCode={languageCode}
            materialTitleId={materialTitleId}
          />
          <div className="material-header__availability-label">
            {availabilityLabels}
          </div>
          {children}
        </div>
      </div>
    </header>
  );
};

export default MaterialHeader;
