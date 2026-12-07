import * as React from "react";
import {
  useGetV1LibraryProfile,
  useGetV1ProductsIdentifier,
  useGetV1UserLoans
} from "../../../../core/publizon/publizon";
import { useText } from "../../../../core/utils/text";
import MaterialAvailabilityTextParagraph from "../generic/MaterialAvailabilityTextParagraph";
import { isAnonymous } from "../../../../core/utils/helpers/user";
import { getPatronLoanQuotas } from "../../../../core/utils/helpers/publizon";
import {
  getDigitalLoanQuota,
  isCostFreeLoan,
  useDigitalLoanDecision,
  useDigitalLoanQuotas
} from "@danskernesdigitalebibliotek/dpl-service-layer";
import useBiblioAdapter from "../../../../core/utils/useBiblioAdapter";
import { hasValue } from "../../../../core/utils/helpers/has-value";
import { constructAdvancedSearchUrl } from "../../../../core/advanced-search/url";
import { ComplexSearchFacetsEnum } from "../../../../core/dbc-gateway/generated/graphql";
import {
  MATERIAL_TYPE_AUDIOBOOKS,
  MATERIAL_TYPE_EBOOKS
} from "../../../../core/advanced-search/material-types";
import { useUrls } from "../../../../core/utils/url";
import { SortOption } from "../../../../core/advanced-search/types";
import Link from "../../../atoms/links/Link";
import {
  DigitalLoanableManifestation,
  opensInPlayer
} from "../../../../core/utils/helpers/digital-loanable-manifestation";

type MaterialAvailabilityTextOnlineProps = {
  /** Shared with the loan buttons so both ask the providers about the same
   * manifestation, and the quota shown is the one its reader or player draws on. */
  loanableManifestation: Pick<
    DigitalLoanableManifestation,
    "identifier" | "opensIn"
  >;
};

const MaterialAvailabilityTextOnline: React.FC<
  MaterialAvailabilityTextOnlineProps
> = ({ loanableManifestation }) => {
  const { identifier } = loanableManifestation;
  const u = useUrls();

  const getAlwaysLoanableDigitalTitlesUrl = (
    type: typeof MATERIAL_TYPE_EBOOKS | typeof MATERIAL_TYPE_AUDIOBOOKS
  ) =>
    constructAdvancedSearchUrl({
      advancedSearchUrl: u("advancedSearchUrl"),
      preSearchFacets: [
        {
          facetField: ComplexSearchFacetsEnum.Generalmaterialtype,
          selectedValues: [type]
        }
      ],
      onlyExtraTitles: true,
      sort: SortOption.LatestPubDateDesc,
      view: "results"
    });

  const isUserAnonymous = isAnonymous();
  const t = useText();
  // With the adapter enabled it is the lending provider, so its quotas are the
  // ones that apply - Publizon's would describe limits the user is no longer
  // borrowing against.
  const viaBiblioAdapter = useBiblioAdapter();

  const { data: productsData } = useGetV1ProductsIdentifier(identifier, {
    query: { enabled: !viaBiblioAdapter }
  });

  const { data: libraryProfileData } = useGetV1LibraryProfile({
    query: {
      enabled: !isUserAnonymous && !viaBiblioAdapter
    }
  });
  const { data: loansData } = useGetV1UserLoans(
    {},
    {
      query: {
        enabled: !isUserAnonymous && !viaBiblioAdapter
      }
    }
  );

  const { data: digitalQuotas } = useDigitalLoanQuotas({
    enabled: !isUserAnonymous && viaBiblioAdapter
  });

  // Only read for its licence - see isCostFree below.
  const { data: loanDecision } = useDigitalLoanDecision(identifier, {
    enabled: viaBiblioAdapter
  });

  if (!productsData && !viaBiblioAdapter) return null;

  const { patronEbookLoans, patronAudioLoans } = getPatronLoanQuotas(loansData);

  const ebookQuota = viaBiblioAdapter
    ? getDigitalLoanQuota({
        quotas: digitalQuotas,
        format: "ebook",
        period: "monthly"
      })
    : {
        current: patronEbookLoans,
        limit: libraryProfileData?.maxConcurrentEbookLoansPerBorrower
      };
  const audioQuota = viaBiblioAdapter
    ? getDigitalLoanQuota({
        quotas: digitalQuotas,
        format: "audiobook",
        period: "monthly"
      })
    : {
        current: patronAudioLoans,
        limit: libraryProfileData?.maxConcurrentAudioLoansPerBorrower
      };

  // Publizon states cost-free outright on the product. The service layer
  // reports the licence can-loan picked; which licences are cost-free is its
  // rule to know - see isCostFreeLoan.
  const isCostFree = viaBiblioAdapter
    ? isCostFreeLoan(loanDecision?.loanProvider)
    : Boolean(productsData?.product?.costFree);

  // We always show the helper text even when the title doesn't count towards the user's quota.
  if (isCostFree) {
    return (
      <MaterialAvailabilityTextParagraph>
        {t("materialIsIncludedText")}
      </MaterialAvailabilityTextParagraph>
    );
  }

  // We don't show quota information when users are logged out
  if (isUserAnonymous) {
    return null;
  }

  // The quota that applies is the one the material's reader or player draws on.
  const format = opensInPlayer(loanableManifestation)
    ? ({
        quota: audioQuota,
        textKey: "onlineLimitMonthAudiobookInfoText",
        materialType: MATERIAL_TYPE_AUDIOBOOKS
      } as const)
    : ({
        quota: ebookQuota,
        textKey: "onlineLimitMonthEbookInfoText",
        materialType: MATERIAL_TYPE_EBOOKS
      } as const);
  const { current, limit } = format.quota;

  if (!hasValue(current) || !hasValue(limit)) {
    return null;
  }

  return (
    <MaterialAvailabilityTextParagraph>
      {t(format.textKey, {
        placeholders: { "@count": current, "@limit": limit }
      })}
      {current >= limit && (
        <>
          {". "}
          <Link
            href={getAlwaysLoanableDigitalTitlesUrl(format.materialType)}
            dataCy="material-always-loanable-link"
          >
            {t("onlineLimitMonthAlwaysLoanableLinkText")}
          </Link>
        </>
      )}
    </MaterialAvailabilityTextParagraph>
  );
};

export default MaterialAvailabilityTextOnline;
