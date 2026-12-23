import { Factory } from "fishery"

import { coverFactory } from "./cover"
import {
  audioBookManifestationIdentifierFactory,
  eBookManifestationIdentifierFactory,
} from "./identifier"
import { materialTypeAudioBookFactory, materialTypeEbookFactory } from "./materials"
import { TWork } from "./works"

type TManifestation = TWork["manifestations"]["all"][0]

export const eBookManifestationFactory = Factory.define<TManifestation>(() => ({
  accessTypes: [
    {
      code: "ONLINE",
      display: "online",
    },
  ],
  access: [
    {
      __typename: "Ereol",
      origin: "eReolen Go",
      url: "https://ereolengo.dk/ting/object/870970-basis:136357166",
      canAlwaysBeLoaned: false,
    },
    {
      __typename: "Ereol",
      origin: "eReolen",
      url: "https://ereolen.dk/ting/object/870970-basis:136357166",
      canAlwaysBeLoaned: false,
    },
  ],
  genreAndForm: ["myter", "billedbøger"],
  publisher: ["Publisher Name"],
  contributorsFromDescription: [],
  contributors: manifestationContributorFactory.buildList(2),
  cover: coverFactory.build(),
  pid: "870970-basis:38772791",
  titles: {
    identifyingAddition: null,
    full: ["Dette er titlen på en e-bog"],
    main: ["Dette er titlen på en e-bog"],
  },
  identifiers: [eBookManifestationIdentifierFactory.build()],
  materialTypes: [materialTypeEbookFactory.build()],
  physicalDescription: null,
  dateFirstEdition: null,
  edition: {
    publicationYear: {
      display: "2023",
      year: 2023,
    },
    edition: "",
    summary: "2023",
  },
}))

export const audioBookManifestationFactory = Factory.define<TManifestation>(() => ({
  accessTypes: [
    {
      code: "ONLINE",
      display: "Digital",
    },
  ],
  access: [],
  genreAndForm: ["myter", "billedbøger"],
  publisher: ["Publisher Name"],
  contributorsFromDescription: [],
  contributors: manifestationContributorFactory.buildList(1),
  cover: coverFactory.build(),
  pid: "870970-basis:38772791",
  titles: {
    identifyingAddition: null,
    full: ["Dette er titlen på en lydbog"],
    main: ["Dette er titlen på en lydbog"],
  },
  identifiers: [audioBookManifestationIdentifierFactory.build()],
  materialTypes: [materialTypeAudioBookFactory.build()],
  physicalDescription: null,
  dateFirstEdition: null,
  edition: {
    publicationYear: {
      display: "2022",
      year: 2022,
    },
    edition: "",
    summary: "2022",
  },
}))

export const manifestationContributorFactory = Factory.define<TManifestation["contributors"][0]>(
  ({ sequence }) => ({ display: `Contributor ${sequence}`, roles: [] })
)
