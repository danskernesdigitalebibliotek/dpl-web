import type { DigitalProvider, ServiceLayerConfig } from "../types"

// The provider this library lends through - see getDigitalProvider.
export const digitalProviderOf = (config: ServiceLayerConfig): DigitalProvider =>
  config.getDigitalProvider?.() ?? "biblio"

/**
 * Every provider the patron may hold a loan or reservation with. A library
 * that has moved to Biblio keeps the Publizon loans made before the switch;
 * a library still on Publizon has never lent through Biblio, so it is not
 * asked - the page only asks the adapter once the library has switched.
 */
export const holdingProvidersOf = (config: ServiceLayerConfig): DigitalProvider[] =>
  digitalProviderOf(config) === "biblio" ? ["biblio", "publizon"] : ["publizon"]

/**
 * What every holding provider answers, together. A provider that fails is
 * logged and left out rather than failing the rest: the page has always read
 * a failed Publizon list as "holds nothing there", and a Biblio outage must
 * not hide the Publizon loans, or the other way round.
 */
export async function readHoldings<T>(
  config: ServiceLayerConfig,
  read: Record<DigitalProvider, () => Promise<T[]>>
): Promise<T[]> {
  const providers = holdingProvidersOf(config)
  const answers = await Promise.allSettled(providers.map(provider => read[provider]()))

  return answers.flatMap((answer, index) => {
    if (answer.status === "fulfilled") {
      return answer.value
    }
    console.error(`Reading ${providers[index]} holdings failed`, answer.reason)
    return []
  })
}
