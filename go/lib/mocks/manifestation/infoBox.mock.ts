import { coverFactory } from "@/cypress/factories/fbi/factory-parts/cover"
import { ManifestationWorkPageFragment } from "@/lib/graphql/generated/fbi/graphql"

const manifestationMock: ManifestationWorkPageFragment = {
  pid: "870970-basis:51579623",
  accessTypes: [],
  identifiers: [
    {
      type: "PUBLIZON",
      value: "9788762722880",
    },
    {
      type: "ISBN",
      value: "9788762722880",
    },
  ],
  materialTypes: [
    {
      materialTypeGeneral: {
        display: "e-bøger",
        code: "EBOOKS",
      },
      materialTypeSpecific: {
        code: "EBOOK",
        display: "e-bog",
      },
    },
  ],
  access: [
    {
      __typename: "Ereol",
      origin: "eReolen",
      url: "https://ereolen.dk/ting/object/870970-basis:51579623",
      canAlwaysBeLoaned: false,
    },
    {
      __typename: "Ereol",
      origin: "eReolen Go",
      url: "https://ereolengo.dk/ting/object/870970-basis:51579623",
      canAlwaysBeLoaned: false,
    },
  ],
  titles: {
    identifyingAddition: null,
    full: ["Den vingede hest Skar"],
    main: ["Den vingede hest Skar"],
  },
  languages: {
    main: [
      {
        display: "dansk",
        iso639Set1: "da",
      },
    ],
  },
  audience: {
    ages: [
      {
        display: "9-11",
      },
    ],
  },
  series: [
    {
      numberInSeries: "Del 14",
      title: "Monsterjagten",
    },
  ],
  subjects: {
    all: [
      {
        display: "monstre",
      },
    ],
  },
  physicalDescription: {
    summaryFull: "112 sider, ill.",
    numberOfPages: null,
  },
  dateFirstEdition: {
    display: "2015",
  },
  genreAndForm: ["roman", "fantasy"],
  publisher: ["Flachs"],
  cover: coverFactory.build(),
  contributors: [
    {
      display: "Trine Bech",
      roles: [],
    },
    {
      display: "Steve Sims",
      roles: [],
    },
  ],
  contributorsFromDescription: [],
  edition: null,
}

export default manifestationMock
