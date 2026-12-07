import React, { FC, useId } from "react";
import MaterialUnavailableNotice from "../../components/material/MaterialUnavailableNotice/MaterialUnavailableNotice";
import { Work } from "../../core/utils/types/entities";
import MaterialPageLayout from "./MaterialPageLayout";
import { useMaterialPageStatistics } from "./useMaterialPageStatistics";
import { MaterialUrlState } from "./useMaterialUrlState";
import { ManifestationSelection } from "./useSelectedManifestations";

type GlobalMaterialPageProps = {
  work: Work;
  selection: ManifestationSelection;
  urlState: MaterialUrlState;
};

/**
 * The page of a work that is not in the library's own catalogue. It can
 * neither be reserved nor loaned here, and its editions cannot be trusted,
 * so the page only says what the work is.
 */
const GlobalMaterialPage: FC<GlobalMaterialPageProps> = ({
  work,
  selection,
  urlState: { openDisclosures }
}) => {
  const materialTitleId = useId();

  useMaterialPageStatistics({
    work,
    selection,
    availabilityStatus: null,
    selectedIssue: null
  });

  return (
    <MaterialPageLayout
      work={work}
      selection={selection}
      openDisclosures={openDisclosures}
      materialTitleId={materialTitleId}
      headerActions={
        <div className="material-header__button">
          <MaterialUnavailableNotice />
        </div>
      }
    />
  );
};

export default GlobalMaterialPage;
