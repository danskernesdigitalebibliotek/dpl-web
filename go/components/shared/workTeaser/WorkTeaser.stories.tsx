import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import WorkTeaser from "@/components/shared/workTeaser/WorkTeaser"
import { eBookManifestationFactory } from "@/cypress/factories/fbi/factory-parts/manifestations"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

const creators = [
  { __typename: "Person", display: "Forfatter Forfattersen" },
] as unknown as WorkTeaserSearchPageFragment["creators"]

// The teaser as it renders the values it is given. WorkTeaserContainer
// works them out from a work.
const meta = {
  title: "components/WorkTeaser",
  component: WorkTeaser,
  parameters: { layout: "centered" },
  decorators: [
    Story => (
      <div className="w-72 p-10">
        <Story />
      </div>
    ),
  ],
  args: {
    title: "Udgavens titel",
    creators,
    url: "/work/work-of:870970-basis:stories?type=EBOOK",
    cover: eBookManifestationFactory.build().cover,
    materialTypes: [
      { iconName: "ebook", isCostFree: false },
      { iconName: "book", isCostFree: false },
    ],
  },
} satisfies Meta<typeof WorkTeaser>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {}

// A cost-free material type makes the icon and the badge blue.
export const BlueTitle: TStory = {
  args: {
    materialTypes: [
      { iconName: "ebook", isCostFree: true },
      { iconName: "book", isCostFree: false },
    ],
  },
}

export const BlueTitleDarkMode: TStory = {
  ...BlueTitle,
  decorators: [darkModeDecorator],
}

// Without a cover the card is left empty.
export const NoCover: TStory = {
  args: { cover: undefined },
}

// The skeleton stands in for the card, title and creators.
export const Waiting: TStory = {
  args: { isWaiting: true },
}
