import {
  useDigitalLoanDecision,
  useServiceLayerConfig
} from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { PublizonIdentifier } from "../../core/utils/types/ids";

/**
 * Availability of an online material, as the library's provider sees it. The
 * service layer decides whether a visitor gets an answer: Biblio's decision is
 * patron-scoped, Publizon's is not.
 */
const useOnlineAvailabilityData = ({
  enabled,
  identifier
}: {
  enabled: boolean;
  identifier: PublizonIdentifier | null;
}) => {
  // An online material outside the e-book service - a PressReader newspaper,
  // whose only identifier is a URI - has no digital id and is unknown to the
  // provider, so asking would only produce a 404.
  const {
    data: loanDecision,
    isLoading,
    isError
  } = useDigitalLoanDecision(identifier, { enabled });
  // A failed Publizon answer has always left the material available; a failed
  // Biblio answer counts as unavailable.
  const failedAnswerIsAvailable =
    useServiceLayerConfig().getDigitalProvider?.() === "publizon";

  // If hook is not enabled make it clear that the loading and availability status is unknown.
  if (!enabled) {
    return {
      isLoading: null,
      isAvailable: null
    };
  }

  return {
    // Disabled queries never report loading, so this only counts the
    // question actually asked.
    isLoading,
    // An online material the provider is not asked about is always
    // available. Publizon's decision also reads a failed product or loan
    // status as available - see LoanDecision.available.
    isAvailable: loanDecision
      ? loanDecision.available
      : !isError || failedAnswerIsAvailable
  };
};

export default useOnlineAvailabilityData;
