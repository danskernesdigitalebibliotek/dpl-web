import { useDeepCompareEffect } from "react-use";
import { statistics } from "../../core/statistics/statistics";
import { useCollectPageStatistics } from "../../core/statistics/useStatistics";
import { getManifestationChildrenOrAdults } from "../../core/utils/helpers/manifestation-fields";
import { Work } from "../../core/utils/types/entities";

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
