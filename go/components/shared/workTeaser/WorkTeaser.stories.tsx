import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import { withServiceLayer } from "@/components/shared/physicalLoanSlider/physicalLoanStoryFixtures"
import WorkTeaser from "@/components/shared/workTeaser/WorkTeaser"
import { eBookManifestationFactory } from "@/cypress/factories/fbi/factory-parts/manifestations"
import { WorkTeaserSearchPageFragment } from "@/lib/graphql/generated/fbi/graphql"

const creators = [
  { __typename: "Person", display: "Forfatter Forfattersen" },
] as unknown as WorkTeaserSearchPageFragment["creators"]

// The teaser as it renders the values it is given. WorkTeaserContainer
// works them out from a work. The heart needs the service layer.
const meta = {
  title: "components/WorkTeaser",
  component: WorkTeaser,
  parameters: { layout: "centered" },
  decorators: [
    withServiceLayer(),
    Story => (
      <div className="w-96 p-10">
        <Story />
      </div>
    ),
  ],
  args: {
    workId: "work-of:870970-basis:stories",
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
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// A cost-free material type makes the icon and the badge blue.
export const BlueTitle: Story = {
  args: {
    materialTypes: [
      { iconName: "ebook", isCostFree: true },
      { iconName: "book", isCostFree: false },
    ],
  },
}

// The variants of the places a teaser is listed: the slider's card is smaller
// and the stacked one stands on a card of its own.
export const Slider: Story = {
  args: { variant: "slider" },
}

export const SliderDarkMode: Story = {
  ...Slider,
  decorators: [darkModeDecorator],
}

export const Stacked: Story = {
  args: { variant: "stacked" },
}

export const StackedDarkMode: Story = {
  ...Stacked,
  decorators: [darkModeDecorator],
}

export const BlueTitleDarkMode: Story = {
  ...BlueTitle,
  decorators: [darkModeDecorator],
}

// Without a cover the card is left empty.
export const NoCover: Story = {
  args: { cover: undefined },
}

// The skeleton stands in for the card, title and creators.
export const Waiting: Story = {
  args: { isWaiting: true },
}
