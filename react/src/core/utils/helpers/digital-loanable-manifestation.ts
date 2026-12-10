import { OpensInType } from "@danskernesdigitalebibliotek/dpl-service-layer-v2";
import { IdentifierTypeEnum } from "../../dbc-gateway/generated/graphql";
import { Manifestation } from "../types/entities";
import { PublizonIdentifier } from "../types/ids";
import { orderManifestationsByYear } from "./general";

// No ISBN stands in when the PUBLIZON identifier is missing: a manifestation
// can carry several ISBNs, and the leading one is not always the one a
// provider lends - a deselected PDF, say.
export const getPublizonIdentifier = (
  manifestation: Manifestation
): PublizonIdentifier | null => {
  const value = manifestation.identifiers?.find(
    (identifier) => identifier.type === IdentifierTypeEnum.Publizon
  )?.value;
  return value ? (value as PublizonIdentifier) : null;
};

export type PublizonManifestation = {
  manifestation: Manifestation;
  identifier: PublizonIdentifier;
};

// The manifestation a provider is asked about and lends, or null when none of them
// carries a PUBLIZON identifier. Several editions of one material type can,
// and the reader expects the newest. orderManifestationsByYear sorts in
// place, which only touches the filtered copy, not the caller's list.
export const getPublizonManifestation = (
  manifestations: Manifestation[]
): PublizonManifestation | null => {
  const [manifestation] = orderManifestationsByYear(
    manifestations.filter(
      (candidate) => getPublizonIdentifier(candidate) !== null
    )
  );
  const identifier = manifestation
    ? getPublizonIdentifier(manifestation)
    : null;
  return manifestation && identifier ? { manifestation, identifier } : null;
};

export type DigitalLoanableManifestation = PublizonManifestation & {
  opensIn: OpensInType;
};

export const opensInReader = (
  loanableManifestation: Pick<DigitalLoanableManifestation, "opensIn">
) => loanableManifestation.opensIn === "reader";

export const opensInPlayer = (
  loanableManifestation: Pick<DigitalLoanableManifestation, "opensIn">
) => loanableManifestation.opensIn === "player";
