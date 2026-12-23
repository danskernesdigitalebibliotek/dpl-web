import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import { CoverPicture } from "@/components/shared/coverPicture/CoverPicture"
import { coverFactory } from "@/cypress/factories/fbi/factory-parts/cover"

const defaultArgs = {
  covers: coverFactory.build(),
  alt: "Cover picture alt text",
}

const meta = {
  title: "components/CoverPicture",
  component: CoverPicture,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    covers: {
      control: { type: "object" },
    },
    alt: {
      control: { type: "text" },
    },
  },
} satisfies Meta<typeof CoverPicture>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {
  args: defaultArgs,
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}

export const DarkMode: TStory = {
  args: defaultArgs,
  decorators: [darkModeDecorator],
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}

export const WithTilt: TStory = {
  args: { ...defaultArgs, withTilt: true },
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}

export const WithTiltDarkMode: TStory = {
  args: { ...defaultArgs, withTilt: true },
  decorators: [darkModeDecorator],
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}

export const WithoutCover: TStory = {
  args: {
    ...defaultArgs,
    covers: { thumbnail: null, xSmall: null, small: null, medium: null, large: null },
  },
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}

export const WithoutCoverDarkMode: TStory = {
  args: {
    ...defaultArgs,
    covers: { thumbnail: null, xSmall: null, small: null, medium: null, large: null },
  },
  decorators: [darkModeDecorator],
  render: args => (
    <div
      className="rounded-base flex aspect-1/1 h-auto w-[90vw] flex-col items-center justify-center
        lg:aspect-4/5 lg:w-[33vw]">
      <CoverPicture {...args} />
    </div>
  ),
}
