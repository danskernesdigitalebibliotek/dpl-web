import { Manifestation } from "../../core/utils/types/entities";
import {
  isArticle,
  isPhysical,
  isPeriodical
} from "../../core/utils/helpers/manifestation-access";
import { DigitalLoanableManifestation } from "../../core/utils/helpers/digital-loanable-manifestation";

export const shouldShowMaterialAvailabilityText = (
  manifestations: Manifestation[],
  loanableManifestation: DigitalLoanableManifestation | null
) => {
  const shouldShowOnlineAvailability = loanableManifestation !== null;

  const shouldShowPhysicalAvailability =
    isPhysical(manifestations) &&
    !isPeriodical(manifestations) &&
    !isArticle(manifestations);

  return shouldShowOnlineAvailability || shouldShowPhysicalAvailability;
};
