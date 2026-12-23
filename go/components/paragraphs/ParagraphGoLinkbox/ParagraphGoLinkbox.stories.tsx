import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import ParagraphGoLinkbox from "@/components/paragraphs/ParagraphGoLinkbox/ParagraphGoLinkbox"
import { placeholderImageUrl } from "@/cypress/factories/placeholder-image"

const meta = {
  title: "paragraphs/ParagraphGoLinkbox",
  component: ParagraphGoLinkbox,
  args: {
    title: "Adrians bogklub 2.0",
    goDescription: "Adrians bogklub 2.0",
    goColor: "content_color_1",
    goImage: {
      mediaImage: {
        url: placeholderImageUrl(800, 600),
        alt: "Placeholder",
        height: 600,
        size: 0,
        width: 800,
        mime: null,
        title: null,
      },
    },
    goLinkParagraph: {
      link: {
        title: "Læs mere",
        url: "/",
      },
      ariaLabel: "Adrians bogklub 2.0",
      targetBlank: false,
    },
  },
} satisfies Meta<typeof ParagraphGoLinkbox>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {
  render: args => <ParagraphGoLinkbox {...args} />,
}

export const DarkMode: TStory = {
  decorators: [darkModeDecorator],
  render: args => <ParagraphGoLinkbox {...args} />,
}

// Without a background color from the CMS the box renders plain.
export const WithoutBackground: TStory = {
  args: { goColor: undefined },
  render: args => <ParagraphGoLinkbox {...args} />,
}

// Every background color the CMS can pick.
export const AllBackgrounds: TStory = {
  parameters: { layout: "fullscreen" },
  render: args => (
    <div className="flex flex-col gap-10 p-10">
      {(
        [
          "content_color_1",
          "content_color_2",
          "content_color_3",
          "content_color_4",
          "content_color_5",
        ] as const
      ).map(color => (
        <ParagraphGoLinkbox key={color} {...args} goColor={color} />
      ))}
    </div>
  ),
}

export const AllBackgroundsDarkMode: TStory = {
  parameters: { layout: "fullscreen" },
  decorators: [darkModeDecorator],
  render: args => (
    <div className="flex flex-col gap-10 p-10">
      {(["content_color_1", "content_color_2", "content_color_3", "content_color_4"] as const).map(
        color => (
          <ParagraphGoLinkbox key={color} {...args} goColor={color} />
        )
      )}
    </div>
  ),
}

export const WithoutBackgroundDarkMode: TStory = {
  decorators: [darkModeDecorator],
  args: { goColor: undefined },
  render: args => <ParagraphGoLinkbox {...args} />,
}
