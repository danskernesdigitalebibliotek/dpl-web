import { Meta, StoryFn } from "@storybook/react-webpack5";
import { ModalManifestationPicker } from "./ModalManifestationPicker";

export default {
  title: "Library / Modals / Manifestation picker",
  component: ModalManifestationPicker,
} as Meta<typeof ModalManifestationPicker>;

const Template: StoryFn<typeof ModalManifestationPicker> = (args) => (
  <ModalManifestationPicker {...args} />
);

const details = [
  { label: "Omfang", value: "S. 12-19" },
  { label: "Sprog", value: "dansk" },
  { label: "Kilde", value: "Tidsskriftsartikler" },
];

export const ManifestationsAndAccesses = Template.bind({});
ManifestationsAndAccesses.args = {
  showModal: true,
  title: "Udgaver og bestillingsmuligheder",
  subtitle: "Når byen holder vejret · 2 udgaver",
  cards: [
    {
      title: "Når byen holder vejret (2024)",
      materialType: "artikel (online)",
      options: [
        {
          label: "Se online",
          helpText: "Du bliver sendt til tidsskrift.dk",
          isChecked: false,
        },
      ],
      details,
    },
    {
      title: "Når byen holder vejret (1998)",
      materialType: "artikel (online)",
      options: [
        {
          label: "Læs artikel",
          helpText: "Læs her med bibliotekets adgang.",
          isChecked: true,
        },
        {
          label: "Se online",
          helpText: "Du bliver sendt til doi.org",
          isChecked: false,
        },
      ],
      details,
    },
  ],
};

export const Accesses = Template.bind({});
Accesses.args = {
  ...ManifestationsAndAccesses.args,
  title: "Bestillingsmuligheder",
  subtitle: "Når byen holder vejret · 1 udgave",
  cards: ManifestationsAndAccesses.args.cards?.slice(1),
};
