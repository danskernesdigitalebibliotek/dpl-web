import { StoryFn, Meta } from "@storybook/react-webpack5";

import TeaserList from "./TeaserList";
import NavTeaser from "../nav-teaser/NavTeaser";
import ImageCredited from "../image-credited/ImageCredited";

const teaser = (
  <NavTeaser
    title="Jul i børnebiblioteket"
    subtitle="Den hyggeligste eftermiddag i børnebiblioteket på Kulturstationen Vanløse."
    media={<ImageCredited src="images/bookcase_sofa.jpg" />}
  />
);

const teaserWithLongTitle = (
  <NavTeaser
    title="Ridderlitteratur, der slår enhver af sadlen og sender dig tilbage til middelalderen"
    subtitle="Nyhedsbrevet Litterær Fluxus er tilbage – denne gang med riddere."
    media={<ImageCredited src="images/card_large.jpg" />}
  />
);

const teaserWithoutImage = (
  <NavTeaser
    title="Lyd og poesi: JUL"
    subtitle="Poesi og musik smelter sammen – en stemningsfuld formiddag på Sydhavnens Bibliotek."
    showMedia
  />
);

const manyItems = [
  teaser,
  teaserWithoutImage,
  teaserWithLongTitle,
  teaser,
  teaserWithLongTitle,
];

export default {
  title: "Library / Teaser list",
  component: TeaserList,
  argTypes: {
    title: { control: "text" },
    linkText: { control: "text" },
    showSubtitles: { control: "boolean" },
    vertical: { control: "boolean" },
    items: { control: false },
  },
  args: {
    title: "Jul på <u>bibliotekerne</u>",
    linkText: "Se alle arrangementer",
    showSubtitles: true,
    vertical: false,
    items: [teaser, teaserWithoutImage, teaserWithLongTitle],
  },
} as Meta<typeof TeaserList>;

const Template: StoryFn<typeof TeaserList> = (args) => <TeaserList {...args} />;

const Horizontal = Template.bind({});

const HorizontalMany = Template.bind({});
HorizontalMany.args = {
  items: manyItems,
};

const HorizontalNoSubtitles = Template.bind({});
HorizontalNoSubtitles.args = {
  showSubtitles: false,
};

const Vertical = Template.bind({});
Vertical.args = {
  vertical: true,
};

const VerticalMany = Template.bind({});
VerticalMany.args = {
  vertical: true,
  items: manyItems,
};

const VerticalNoSubtitles = Template.bind({});
VerticalNoSubtitles.args = {
  vertical: true,
  showSubtitles: false,
};

const NoTitleOrLink = Template.bind({});
NoTitleOrLink.args = {
  title: undefined,
  linkText: undefined,
};

export {
  Horizontal,
  HorizontalMany,
  HorizontalNoSubtitles,
  Vertical,
  VerticalMany,
  VerticalNoSubtitles,
  NoTitleOrLink,
};
