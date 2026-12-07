import type { Meta, StoryObj } from "@storybook/react-webpack5";
import globalConfigArgs, {
  argTypes as globalConfigArgTypes
} from "../../core/storybook/globalConfigArgs";
import globalTextArgs, {
  argTypes as globalTextArgTypes
} from "../../core/storybook/globalTextArgs";
import serviceUrlArgs, {
  argTypes as serviceUrlArgTypes
} from "../../core/storybook/serviceUrlArgs";
import OpeningHours from "./OpeningHours.entry";

const meta: Meta<typeof OpeningHours> = {
  title: "Apps / Opening Hours",
  component: OpeningHours,
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore: can't figure out how to type globalConfigArgTypes, globalTextArgTypes and serviceUrlArgTypes
  argTypes: {
    ...globalConfigArgTypes,
    ...globalTextArgTypes,
    ...serviceUrlArgTypes,
    initialDate: {
      control: { type: "date" }
    },
    branchId: {
      control: { type: "number" }
    },
    showOpeningHoursForWeekText: {
      control: { type: "text" }
    },
    weekText: {
      control: { type: "text" }
    },
    libraryIsClosedText: {
      control: { type: "text" }
    },
    openingHoursHeadingText: {
      control: { type: "text" }
    }
  }
};

export default meta;

type Story = StoryObj<typeof OpeningHours>;

export const Primary: Story = {
  args: {
    ...globalConfigArgs,
    ...globalTextArgs,
    ...serviceUrlArgs,
    initialDate: new Date("2024-03-25"),
    branchId: 12,
    showOpeningHoursForWeekText: "Show opening hours for week",
    weekText: "Week",
    libraryIsClosedText: "The library is closed this day",
    openingHoursHeadingText: "Opening hours"
  }
};

export const materialWithoutType: Story = {
  args: {
    ...Primary.args
  }
};
