import { StoryFn, Meta } from "@storybook/react-webpack5";

import NavGrid from "./NavGrid";
import NavTeaser from "../nav-teaser/NavTeaser";
import ImageCredited from "../image-credited/ImageCredited";

const teaser = (
  <NavTeaser
    title="Læseklub for børn"
    subtitle="Savner du nogen at dele dine læseoplevelser med? Trænger du til ny inspiration fra andre på din egen alder?"
  />
);

const teaserWithPlaceholder = (
  <NavTeaser
    title="Læseklub for voksne"
    subtitle="Savner du nogen at dele dine læseoplevelser med? Trænger du til ny inspiration fra andre på din egen alder?"
    showMedia
  />
);

const teaserWithImage = (
  <NavTeaser
    title="Læseklub for børn"
    subtitle="Savner du nogen at dele dine læseoplevelser med?"
    media={<ImageCredited src="images/bookcase_sofa.jpg" />}
  />
);

const teaserWithLongTitle = (
  <NavTeaser
    title="Bibliotekarerne anbefaler læsning til de lange og mørke vinteraftener"
    subtitle="Kort beskrivelse."
    media={<ImageCredited src="images/bookcase_sofa.jpg" />}
  />
);

const teaserWithLongSubtitle = (
  <NavTeaser
    title="Læseklub"
    subtitle="Savner du nogen at dele dine læseoplevelser med? Trænger du til ny inspiration fra andre på din egen alder? Så kom og vær med, når vi mødes hver anden torsdag."
    media={<ImageCredited src="images/bookcase_sofa.jpg" />}
  />
);

export default {
  title: "Library / Nav grid ('Navigationskomponent')",
  component: NavGrid,
  argTypes: {
    title: { control: "text" },
    showSubtitles: { control: "boolean" },
    showImages: { control: "boolean" },
    showAll: { control: "boolean" },
    items: { control: false },
  },
  args: {
    title: "Nyheder",
    showSubtitles: true,
    items: [teaser],
  },
  parameters: {
    design: {
      type: "figma",
      url: "https://www.figma.com/file/Zx9GrkFA3l4ISvyZD2q0Qi/Designsystem?type=design&node-id=434-6449&mode=design&t=BnLo07eCsytFa8Ik-4",
    },
  },
} as Meta<typeof NavGrid>;

const Template: StoryFn<typeof NavGrid> = (args) => <NavGrid {...args} />;

const One = Template.bind({});

const Tree = Template.bind({});
Tree.args = {
  items: [teaser, teaser, teaser],
};

const Many = Template.bind({});
Many.args = {
  items: [
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
    teaser,
  ],
};

const ManyShowAll = Template.bind({});
ManyShowAll.args = {
  showAll: true,
  items: Array(15).fill(teaser),
};

const NoSubtitles = Template.bind({});
NoSubtitles.args = {
  showSubtitles: false,
  items: [teaser, teaser, teaser],
};

const WithImages = Template.bind({});
WithImages.args = {
  showImages: true,
  items: [
    teaserWithImage,
    teaserWithImage,
    teaserWithImage,
    teaserWithImage,
    teaserWithPlaceholder,
    teaserWithImage,
  ],
};

const WithImagesFew = Template.bind({});
WithImagesFew.args = {
  showImages: true,
  items: [teaserWithImage, teaserWithImage, teaserWithPlaceholder],
};

const WithImagesMany = Template.bind({});
WithImagesMany.args = {
  showImages: true,
  items: Array(10).fill(teaserWithImage),
};

const TwoColumns = Template.bind({});
TwoColumns.args = {
  items: Array(6).fill(teaser),
};

const WithImagesNoSubtitles = Template.bind({});
WithImagesNoSubtitles.args = {
  showImages: true,
  showSubtitles: false,
  items: Array(6).fill(teaserWithImage),
};

const LongTitles = Template.bind({});
LongTitles.args = {
  showImages: true,
  items: [
    teaserWithLongTitle,
    teaserWithLongSubtitle,
    teaserWithLongSubtitle,
    teaserWithLongTitle,
  ],
};

export {
  One,
  Tree,
  Many,
  ManyShowAll,
  NoSubtitles,
  WithImages,
  WithImagesFew,
  WithImagesMany,
  TwoColumns,
  WithImagesNoSubtitles,
  LongTitles,
};
