import type { TDplCmsPublicConfig } from "@/lib/config/dpl-cms/configSchemas"

// Whether digital materials go through the Biblio adapter (the service
// layer) rather than straight to Publizon. The flag alone decides: Publizon
// is shut down, so a site missing the adapter's url or SDK keys must not fall
// back to it.
export const isBiblioAdapterActive = (biblio?: TDplCmsPublicConfig["biblio"]) =>
  Boolean(biblio?.enabled)
