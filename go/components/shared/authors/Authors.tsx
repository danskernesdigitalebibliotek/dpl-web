import Link from "next/link"
import React from "react"

import {
  ManifestationDetailsFragment,
  WorkFullWorkPageFragment,
} from "@/lib/graphql/generated/fbi/graphql"
import { getAllCreators } from "@/lib/helpers/helper.creators"
import { resolveUrl } from "@/lib/helpers/helper.routes"

type TAuthorsProps = {
  creators: WorkFullWorkPageFragment["creators"] | ManifestationDetailsFragment["contributors"]
}

const Authors = ({ creators }: TAuthorsProps) => {
  const workCreators = getAllCreators(creators)

  return (
    <>
      {!!workCreators.length && (
        <h2 className="text-typo-body-md md:text-typo-body-lg text-foreground-muted mt-2 lg:mt-2.5">
          {"Af "}
          {workCreators.map((creator, index) => {
            return (
              <React.Fragment key={index}>
                <span className="animate-text-underline">
                  <Link
                    href={resolveUrl({
                      routeParams: { search: "search" },
                      queryParams: { q: creator },
                    })}
                    className="animate-text-underline focus-visible focus-visible:rounded-sm">
                    {creator}
                  </Link>
                </span>
                {index + 1 < creators.length && ", "}
              </React.Fragment>
            )
          })}
        </h2>
      )}
    </>
  )
}

export default Authors
