import { Factory } from "fishery"

import { TWork } from "./works"

type TMaterialType = TWork["materialTypes"][0]

export const materialTypeEbookFactory = Factory.define<TMaterialType>(() => ({
  materialTypeGeneral: {
    display: "e-bøger",
    code: "EBOOKS",
  },
  materialTypeSpecific: {
    code: "EBOOK",
    display: "e-bog",
  },
}))

export const materialTypeAudioBookFactory = Factory.define<TMaterialType>(() => ({
  materialTypeGeneral: {
    display: "lydbøger",
    code: "AUDIO_BOOKS",
  },
  materialTypeSpecific: {
    code: "AUDIO_BOOK_ONLINE",
    display: "lydbog (online)",
  },
}))
