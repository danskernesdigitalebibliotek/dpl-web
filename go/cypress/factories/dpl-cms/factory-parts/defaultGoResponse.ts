import { Factory } from "fishery"

import { GetPageByPathQuery } from "@/lib/graphql/generated/dpl-cms/graphql"

// Default response which must be a part of every dpl-cms graphql query response
export default Factory.define<GetPageByPathQuery["go"]>(() => ({
  cacheTags: [],
}))
