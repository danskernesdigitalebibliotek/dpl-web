import { first } from "lodash";
import { useDeepCompareEffect } from "react-use";
import { statistics } from "../../core/statistics/statistics";
import { useCollectPageStatistics } from "../../core/statistics/useStatistics";
import { getManifestationChildrenOrAdults } from "../../core/utils/helpers/manifestation-fields";
import { getMaterialTypes } from "../../core/utils/helpers/manifestation-material-type";
import { Manifestation, Work } from "../../core/utils/types/entities";

/** Collects the page statistics that describe the work itself. */
export const useMaterialPageStatistics = (work: Work) => {
  const { collectPageStatistics } = useCollectPageStatistics();

  useDeepCompareEffect(() => {
    if (work.genreAndForm) {
      collectPageStatistics({
        ...statistics.materialGenre,
        trackedData: work.genreAndForm.join(", ")
      });
    }
    if (work.mainLanguages) {
      const languageNames = work.mainLanguages.map(
        (language) => language.display
      );
      collectPageStatistics({
        ...statistics.materialLanguage,
        trackedData: languageNames.join(", ")
      });
    }
    if (work.dk5MainEntry) {
      collectPageStatistics({
        ...statistics.materialTopicNumber,
        trackedData: work.dk5MainEntry.display
      });
    }
    if (work.manifestations.bestRepresentation) {
      collectPageStatistics({
        ...statistics.materialAudience,
        trackedData: getManifestationChildrenOrAdults(
          work.manifestations.bestRepresentation
        )
      });
    }
    if (work.fictionNonfiction) {
      collectPageStatistics({
        ...statistics.materialFictionNonFiction,
        trackedData: work.fictionNonfiction.display
      });
    }
    // In this case we only want to track once - on work data load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [work]);
};

/** Collects the page statistics that describe the selected material type. */
export const useSelectionStatistics = (
  selectedManifestations: Manifestation[]
) => {
  const { collectPageStatistics } = useCollectPageStatistics();
  const materialTypes = getMaterialTypes(selectedManifestations);

  useDeepCompareEffect(() => {
    collectPageStatistics({
      ...statistics.materialType,
      trackedData: materialTypes.join(", ")
    });
    collectPageStatistics({
      ...statistics.materialSource,
      trackedData: first(first(selectedManifestations)?.source) ?? "No source"
    });
    // Tracked once per selected material type, not per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialTypes]);
};
