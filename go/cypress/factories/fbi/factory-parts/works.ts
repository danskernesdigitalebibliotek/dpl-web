import { Factory } from "fishery"

import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

import {
  audioBookManifestationIdentifierFactory,
  eBookManifestationIdentifierFactory,
} from "./identifier"
import { audioBookManifestationFactory, eBookManifestationFactory } from "./manifestations"
import { materialTypeAudioBookFactory, materialTypeEbookFactory } from "./materials"

export type TWork = WorkTeaserSearchPageFragment

export const AudioBookFactory = Factory.define<TWork>(({ sequence }) => ({
  workId: sequence.toString(),
  titles: {
    full: ["Dette er titlen på en lydbog"],
    original: null,
  },
  workYear: null,
  creators: [
    {
      display: "Forfatternavn 1",
      __typename: "Person",
    },
  ],
  materialTypes: [materialTypeEbookFactory.build(), materialTypeAudioBookFactory.build()],
  manifestations: {
    // Both manifestations carry the work's title, so the card shows it
    // whichever one it picks.
    all: [
      eBookManifestationFactory.build({ titles: audioBookManifestationFactory.build().titles }),
      audioBookManifestationFactory.build(),
    ],
    bestRepresentation: audioBookManifestationFactory.build(),
  },
}))

export const EBookFactory = Factory.define<TWork>(({ sequence }) => ({
  workId: sequence.toString(),
  titles: {
    full: ["Dette er titlen på en e-bog"],
    original: null,
  },
  workYear: null,
  creators: [
    {
      display: "Forfatternavn 2",
      __typename: "Person",
    },
    {
      display: "Forfatternavn 3",
      __typename: "Person",
    },
  ],
  materialTypes: [materialTypeEbookFactory.build(), materialTypeAudioBookFactory.build()],
  manifestations: {
    all: [eBookManifestationFactory.build(), audioBookManifestationFactory.build()],
    bestRepresentation: eBookManifestationFactory.build(),
  },
}))

export const worksWithIdentifiersFactory = Factory.define<TWork[], { identifiers: string[] }>(
  ({ transientParams }) => {
    const { identifiers = [] } = transientParams

    return identifiers.map((identifier, index) => {
      if (index % 2 === 0) {
        return EBookFactory.build({
          manifestations: {
            all: [
              eBookManifestationFactory.build({
                identifiers: [eBookManifestationIdentifierFactory.build({ value: identifier })],
              }),
            ],
            bestRepresentation: eBookManifestationFactory.build({
              identifiers: [eBookManifestationIdentifierFactory.build({ value: identifier })],
            }),
          },
        })
      }

      return AudioBookFactory.build({
        manifestations: {
          all: [
            audioBookManifestationFactory.build({
              identifiers: [audioBookManifestationIdentifierFactory.build({ value: identifier })],
            }),
          ],
          bestRepresentation: audioBookManifestationFactory.build({
            identifiers: [audioBookManifestationIdentifierFactory.build({ value: identifier })],
          }),
        },
      })
    })
  }
)

export const CombinedWorkFactory = Factory.define<TWork>(({ sequence }) => {
  const isAudioBook = sequence % 2 === 0
  return isAudioBook
    ? AudioBookFactory.build({ workId: sequence.toString() })
    : EBookFactory.build({ workId: sequence.toString() })
})
