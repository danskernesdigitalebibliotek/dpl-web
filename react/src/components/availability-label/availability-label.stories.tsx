import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import serviceUrlArgs from "../../core/storybook/serviceUrlArgs";
import { withConfig } from "../../core/utils/config";
import { getCurrentLocation } from "../../core/utils/helpers/url";
import { withUrls } from "../../core/utils/url";
import { AvailabilityLabel } from "./availability-label";
import globalTextArgs from "../../core/storybook/globalTextArgs";
import globalConfigArgs from "../../core/storybook/globalConfigArgs";
import { AccessTypeCodeEnum } from "../../core/dbc-gateway/generated/graphql";
import { PublizonIdentifier, FaustId } from "../../core/utils/types/ids";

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
    faustIds: {
      name: "Faust Ids",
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
    },
    identifier: {
      name: "Digital identifier",
      control: { type: "text" }
    },
    accessTypes: {
      name: "Access types",
      options: [...Object.values(AccessTypeCodeEnum)],
      control: { type: "check" }
    }
  },
  args: {
    ...serviceUrlArgs,
    ...globalTextArgs,
    ...globalConfigArgs,
    faustIds: ["62523611" as FaustId],
    cursorPointer: false,
    dataCy: "",
    identifier: null,
    accessTypes: [],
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
    faustIds: ["61435867" as FaustId]
  }
};

export const MoreThanOneID: Story = {
  args: {
    faustIds: [
      "62523611" as FaustId,
      "62150041" as FaustId,
      "61435867" as FaustId
    ]
  }
};

export const Selected: Story = {
  args: {
    faustIds: ["62523611" as FaustId],
    manifestText: "lydbog (cd-mp3)",
    selected: true
  }
};

export const Unavailable: Story = {
  args: {
    faustIds: ["62523611" as FaustId],
    manifestText: "ebog"
  }
};

export const EBogPrinsenHarry: Story = {
  args: {
    identifier: "9788763844123" as PublizonIdentifier,
    manifestText: "ebog",
    accessTypes: [AccessTypeCodeEnum.Online]
  }
};
