import { coverFactory } from "@/cypress/factories/fbi/factory-parts/cover"
import { WorkFullWorkPageFragment } from "@/lib/graphql/generated/fbi/graphql"

const workMock: WorkFullWorkPageFragment = {
  workId: "work-of:870970-basis:28412932",
  titles: {
    full: ["Den vingede hest Skar"],
    original: ["Skor the winged stallion"],
  },
  creators: [
    {
      display: "Adam Blade",
      __typename: "Person",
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
    {
      materialTypeGeneral: {
        display: "lydbøger",
        code: "AUDIO_BOOKS",
      },
      materialTypeSpecific: {
        code: "AUDIO_BOOK_ONLINE",
        display: "lydbog (online)",
      },
    },
  ],
  workYear: {
    display: "2008",
  },
  abstract: [
    "Fantasy. Tom er stadig i Gorgonia. Denne gang skal han redde Epos fra den væmmelige hest Skar.",
  ],
  manifestations: {
    all: [
      {
        pid: "870970-basis:38634097",
        identifiers: [
          {
            type: "PUBLIZON",
            value: "9788762735934",
          },
          {
            type: "ISBN",
            value: "9788762735934",
          },
        ],
        materialTypes: [
          {
            materialTypeGeneral: {
              display: "lydbøger",
              code: "AUDIO_BOOKS",
            },
            materialTypeSpecific: {
              code: "AUDIO_BOOK_ONLINE",
              display: "lydbog (online)",
            },
          },
        ],
        accessTypes: [],
        access: [
          {
            __typename: "Ereol",
            origin: "eReolen Go",
            url: "https://ereolengo.dk/ting/object/870970-basis:38634097",
            canAlwaysBeLoaned: false,
          },
          {
            __typename: "Ereol",
            origin: "eReolen",
            url: "https://ereolen.dk/ting/object/870970-basis:38634097",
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
          summaryFull: "61 min.",
          numberOfPages: null,
        },
        dateFirstEdition: null,
        genreAndForm: ["fantasy", "romaner", "roman"],
        publisher: ["Gad"],
        cover: coverFactory.build(),
        contributors: [
          {
            display: "Michael Brostrup",
            roles: [],
          },
          {
            display: "Trine Bech",
            roles: [],
          },
        ],
        contributorsFromDescription: [],
        edition: null,
      },
      {
        pid: "870970-basis:51579623",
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
        accessTypes: [],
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
      },
    ],
    bestRepresentation: {
      pid: "870970-basis:38634097",
      identifiers: [
        {
          type: "PUBLIZON",
          value: "9788762735934",
        },
        {
          type: "ISBN",
          value: "9788762735934",
        },
      ],
      materialTypes: [
        {
          materialTypeGeneral: {
            display: "lydbøger",
            code: "AUDIO_BOOKS",
          },
          materialTypeSpecific: {
            code: "AUDIO_BOOK_ONLINE",
            display: "lydbog (online)",
          },
        },
      ],
      accessTypes: [],
      access: [
        {
          __typename: "Ereol",
          origin: "eReolen Go",
          url: "https://ereolengo.dk/ting/object/870970-basis:38634097",
          canAlwaysBeLoaned: false,
        },
        {
          __typename: "Ereol",
          origin: "eReolen",
          url: "https://ereolen.dk/ting/object/870970-basis:38634097",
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
        summaryFull: "61 min.",
        numberOfPages: null,
      },
      dateFirstEdition: null,
      genreAndForm: ["fantasy", "romaner", "roman"],
      publisher: ["Gad"],
      cover: coverFactory.build(),
      contributors: [
        {
          display: "Michael Brostrup",
          roles: [],
        },
        {
          display: "Trine Bech",
          roles: [],
        },
      ],
      contributorsFromDescription: [],
      edition: null,
    },
  },
}

export default workMock
