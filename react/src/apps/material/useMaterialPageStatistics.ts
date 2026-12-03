import { useEffect } from "react";
import { first } from "lodash";
import { PeriodicalEdition } from "../../components/material/periodical/helper";
import { useDeepCompareEffect } from "react-use";
import { statistics } from "../../core/statistics/statistics";
import {
  useCollectPageStatistics,
  usePageStatistics
} from "../../core/statistics/useStatistics";
import { getManifestationChildrenOrAdults } from "../../core/utils/helpers/manifestation-fields";
import { getMaterialTypes } from "../../core/utils/helpers/manifestation-material-type";
import { useText } from "../../core/utils/text";
import { AvailabilityStatus } from "../../core/utils/types/availability-status";
import { Manifestation, Work } from "../../core/utils/types/entities";
import { ManifestationSelection } from "./useSelectedManifestations";

/** Collects the page statistics that describe the work itself. */
const useWorkStatistics = (work: Work) => {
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

/**
 * Collects the page statistics that describe the selected material type.
 * Its availability is collected once it is known.
 */
const useSelectionStatistics = ({
  selectedManifestations,
  availabilityStatus
}: {
  selectedManifestations: Manifestation[];
  availabilityStatus: AvailabilityStatus | null;
}) => {
  const t = useText();
  const { collectPageStatistics } = useCollectPageStatistics();
  const materialTypes = getMaterialTypes(selectedManifestations);
  const isAvailabilityKnown =
    availabilityStatus !== null && availabilityStatus !== "loading";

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

  useDeepCompareEffect(() => {
    if (!isAvailabilityKnown) {
      return;
    }

    collectPageStatistics({
      ...statistics.materialStatus,
      trackedData:
        availabilityStatus === "available"
          ? t("availabilityAvailableText")
          : t("availabilityUnavailableText")
    });
    // Tracked once per selected material type and answer, not per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialTypes, availabilityStatus]);
};

/**
 * Everything the material page tracks: what the work and the selected
 * material type are, and a page view whenever the selection changes.
 */
export const useMaterialPageStatistics = ({
  work,
  selection,
  availabilityStatus,
  selectedIssue
}: {
  work: Work;
  selection: ManifestationSelection;
  /** Null when the availability is not shown, so not tracked either. */
  availabilityStatus: AvailabilityStatus | null;
  selectedIssue: PeriodicalEdition | null;
}) => {
  const { updatePageStatistics } = usePageStatistics();

  useWorkStatistics(work);
  useSelectionStatistics({
    selectedManifestations: selection.manifestations,
    availabilityStatus
  });

  useEffect(() => {
    updatePageStatistics({ waitTime: 2500 });
    // The page view is tracked again whenever the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selection.materialType,
    selectedIssue?.volumeYear,
    selectedIssue?.volumeNumber
  ]);
};
