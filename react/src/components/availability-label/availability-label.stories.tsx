import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import serviceUrlArgs from "../../core/storybook/serviceUrlArgs";
import { withConfig } from "../../core/utils/config";
import { getCurrentLocation } from "../../core/utils/helpers/url";
import { withUrls } from "../../core/utils/url";
import { AvailabilityLabel } from "./availability-label";
import globalTextArgs from "../../core/storybook/globalTextArgs";
import globalConfigArgs from "../../core/storybook/globalConfigArgs";
import { AvailabilitySource } from "../../core/utils/helpers/availability-source";
import { PublizonIdentifier, FaustId } from "../../core/utils/types/ids";

const physical = (...faustIds: string[]): AvailabilitySource => ({
  kind: "physical",
  faustIds: faustIds as FaustId[]
});

// The configuration below addresses the different variables,
// their default values, and how they translate into storybook
// controls.
const meta: Meta<typeof AvailabilityLabel> = {
  title: "Components/Availability Label",
  component: AvailabilityLabel,
  argTypes: {
    ...serviceUrlArgs,
    ...globalTextArgs,
    ...globalConfigArgs,
    source: {
      name: "Availability source",
      control: { type: "object" }
    },
    manifestText: {
      name: "Manifestation text",
      control: { type: "text" }
    },
    url: {
      name: "Link",
      control: { type: "text" }
    },
    selected: {
      name: "selected",
      control: { type: "boolean" }
    },
    cursorPointer: {
      name: "Cursor pointer",
      control: { type: "boolean" }
    },
    dataCy: {
      name: "Cypress data attribute",
      control: { type: "text" }
    }
  },
  args: {
    ...serviceUrlArgs,
    ...globalTextArgs,
    ...globalConfigArgs,
    source: physical("62523611"),
    cursorPointer: false,
    dataCy: "",
    manifestText: "Bog",
    url: new URL("/", getCurrentLocation()),
    selected: false
  },
  decorators: [
    (Story) => {
      const DecoratedStory = withUrls(withConfig(Story));
      return <DecoratedStory />;
    }
  ]
};

export default meta;

type Story = StoryObj<typeof AvailabilityLabel>;

export const Available: Story = {
  args: {
    source: physical("61435867")
  }
};

export const MoreThanOneID: Story = {
  args: {
    source: physical("62523611", "62150041", "61435867")
  }
};

export const Selected: Story = {
  args: {
    manifestText: "lydbog (cd-mp3)",
    selected: true
  }
};

export const Unavailable: Story = {
  args: {
    manifestText: "ebog"
  }
};

export const EBogPrinsenHarry: Story = {
  args: {
    source: {
      kind: "online",
      identifier: "9788763844123" as PublizonIdentifier
    },
    manifestText: "ebog"
  }
};
