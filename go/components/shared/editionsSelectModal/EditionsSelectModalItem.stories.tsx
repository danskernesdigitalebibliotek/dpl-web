import { ServiceLayerProvider } from "@danskernesdigitalebibliotek/dpl-service-layer"
import type { Meta, StoryObj } from "@storybook/nextjs"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React, { useState } from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import EditionsSelectModalItem from "@/components/shared/editionsSelectModal/EditionsSelectModalItem"
import {
  buildCover,
  buildEdition,
  buildEditions,
  storyServiceLayerConfig,
} from "@/components/shared/editionsSelectModal/stories.fixtures"
import StatusLabel from "@/components/shared/statusLabel/StatusLabel"
import { ManifestationWorkPageFragment } from "@/lib/graphql/generated/fbi/graphql"

const editions = buildEditions()

const withProviders = (Story: React.ComponentType): React.ReactElement => (
  <QueryClientProvider client={new QueryClient()}>
    <ServiceLayerProvider config={storyServiceLayerConfig}>
      <Story />
    </ServiceLayerProvider>
  </QueryClientProvider>
)

const meta = {
  title: "components/EditionsSelectModalItem",
  component: EditionsSelectModalItem,
  decorators: [withProviders],
  args: {
    manifestation: editions[0],
    name: "story-edition",
    checked: true,
    onSelect: () => {},
  },
} satisfies Meta<typeof EditionsSelectModalItem>

export default meta
type TStory = StoryObj<typeof meta>

// The grid the modal itself renders, showing the cards as a row.
const Grid = () => {
  const [checked, setChecked] = useState("pid-1")
  return (
    <div className="bg-background max-w-3xl p-8">
      <div className="grid auto-rows-auto grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3">
        {editions.map(edition => (
          <EditionsSelectModalItem
            key={edition.pid}
            manifestation={edition}
            name="story-edition"
            checked={checked === edition.pid}
            onSelect={() => setChecked(edition.pid)}
          />
        ))}
      </div>
    </div>
  )
}

export const Default: TStory = {
  render: () => <Grid />,
}

// A single card, for looking at the detail rows on their own.
export const Single: TStory = {
  render: () => (
    <div className="bg-background w-60 p-8">
      <EditionsSelectModalItem
        manifestation={editions[0]}
        name="story-single"
        checked
        onSelect={() => {}}
      />
    </div>
  ),
}

// An edition that cannot be borrowed right now still renders its status.
export const Unavailable: TStory = {
  render: () => (
    <div className="bg-background w-60 p-8">
      <EditionsSelectModalItem
        manifestation={editions[0]}
        name="story-unavailable"
        checked={false}
        onSelect={() => {}}
        unavailableLabel={<StatusLabel variant="warning">Udlånt lige nu</StatusLabel>}
        unavailableText="Udlånt lige nu"
      />
    </div>
  ),
}

// Six cards over two rows, the first carrying a long publisher and a status
// label: each row sizes to its own tallest card.
export const Rows: TStory = {
  render: () => (
    <div className="bg-background max-w-3xl p-8">
      <div className="grid auto-rows-auto grid-cols-3 gap-x-[2%] gap-y-7">
        <EditionsSelectModalItem
          manifestation={editions[1]}
          name="story-rows"
          checked={false}
          onSelect={() => {}}
          unavailableLabel={
            <StatusLabel variant="warning" subline="Du er nr. 3 i køen" className="w-full">
              Udlånt lige nu
            </StatusLabel>
          }
          unavailableText="Udlånt lige nu"
        />
        {editions.slice(0, 2).map((edition, i) => (
          <EditionsSelectModalItem
            key={`top-${i}`}
            manifestation={edition}
            name="story-rows"
            checked={false}
            onSelect={() => {}}
          />
        ))}
        {editions.map((edition, i) => (
          <EditionsSelectModalItem
            key={`bottom-${i}`}
            manifestation={edition}
            name="story-rows"
            checked={false}
            onSelect={() => {}}
          />
        ))}
      </div>
    </div>
  ),
}

// The modal's own wrapper classes, for the breakpoint behaviour.
export const ModalGrid: TStory = {
  render: () => (
    <div className="bg-background px-grid-edge py-6 lg:px-10">
      <div
        className="grid auto-rows-auto grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 sm:gap-x-6
          sm:gap-y-7 md:grid-cols-3 lg:grid-cols-2">
        {[...editions, ...editions].map((edition, i) => (
          <EditionsSelectModalItem
            key={i}
            manifestation={edition}
            name="story-modalgrid"
            checked={false}
            onSelect={() => {}}
          />
        ))}
      </div>
    </div>
  ),
}

// Row 1 holds one very tall card (a long publisher plus a status label) and two
// short ones; row 2 is uniformly short and stays short.
export const UnevenRows: TStory = {
  render: () => {
    const tall = buildEdition({
      pid: "tall",
      cover: buildCover(420, 720),
      publisher: ["Et meget langt forlagsnavn der fylder flere linjer i kortet"],
    })
    const short = buildEdition({ pid: "short", cover: buildCover(660, 720), publisher: ["Kort"] })
    return (
      <div className="bg-background p-8">
        <div className="grid auto-rows-auto grid-cols-3 gap-x-6 gap-y-7">
          <EditionsSelectModalItem
            manifestation={tall}
            name="story-uneven"
            checked={false}
            onSelect={() => {}}
            unavailableLabel={
              <StatusLabel variant="warning" subline="Du er nr. 3 i køen" className="w-full">
                Udlånt lige nu
              </StatusLabel>
            }
            unavailableText="Udlånt lige nu"
          />
          {["a", "b", "c", "d", "e"].map(key => (
            <EditionsSelectModalItem
              key={key}
              manifestation={short}
              name="story-uneven"
              checked={false}
              onSelect={() => {}}
            />
          ))}
        </div>
      </div>
    )
  },
}

// An audiobook row as the data arrives: one edition with a running time, one
// with none, one with no publisher.
export const AudiobookRow: TStory = {
  render: () => {
    const audio = (pid: string, overrides: Partial<ManifestationWorkPageFragment> = {}) =>
      buildEdition({
        pid,
        cover: buildCover(500, 500),
        materialTypes: [
          {
            materialTypeGeneral: { code: "AUDIO_BOOKS", display: "lydbøger" },
            materialTypeSpecific: { code: "AUDIO_BOOK", display: "lydbog" },
          },
        ],
        ...overrides,
      } as Partial<ManifestationWorkPageFragment>)

    const editions = [
      audio("a1", {
        physicalDescription: { summaryFull: "2 t., 14 min.", numberOfPages: null },
      }),
      audio("a2", {
        // No running time: the "Varighed" row holds a placeholder.
        physicalDescription: { summaryFull: null, numberOfPages: null },
      }),
      audio("a3", {
        publisher: [],
        physicalDescription: { summaryFull: "5 t., 3 min.", numberOfPages: null },
      }),
    ]

    return (
      <div className="bg-background px-grid-edge py-6 lg:px-10">
        <div className="grid auto-rows-auto grid-cols-3 gap-x-6 gap-y-7">
          {editions.map(edition => (
            <EditionsSelectModalItem
              key={edition.pid}
              manifestation={edition}
              name="story-audio"
              checked={false}
              onSelect={() => {}}
            />
          ))}
        </div>
      </div>
    )
  },
}

export const Skeleton: TStory = {
  render: () => (
    <div className="bg-background max-w-3xl p-8">
      <div className="grid auto-rows-auto grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3">
        <EditionsSelectModalItem.Skeleton />
        <EditionsSelectModalItem.Skeleton />
        <EditionsSelectModalItem.Skeleton />
      </div>
    </div>
  ),
}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: () => <Grid />,
}
