import {
  MaterialAvailability,
  Patron,
  Reservation,
  ServiceLayerProvider,
  materialAvailabilityQueryKey,
  patronQueryKey,
  reservationsQueryKey,
} from "@danskernesdigitalebibliotek/dpl-service-layer"
import type { Meta, StoryObj } from "@storybook/nextjs"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import ReservationModal from "@/components/shared/reservationModal/ReservationModal"
import { Toaster } from "@/components/shared/toaster/Toaster"
import { branchTitleQueryKey } from "@/hooks/useBranchTitle.keys"
import { useGetMaterialQuery } from "@/lib/graphql/generated/fbi/graphql"
import { getFaustIdsFromManifestations } from "@/lib/helpers/ids"
import manifestationMock from "@/lib/mocks/manifestation/infoBox.mock"
import workMock from "@/lib/mocks/work/infoBox.mock"

const physicalManifestation = {
  ...manifestationMock,
  pid: "870970-basis:12345678",
  materialTypes: [
    {
      materialTypeGeneral: { display: "bøger", code: "BOOKS" },
      materialTypeSpecific: { code: "BOOK", display: "bog" },
    },
  ],
  titles: { full: ["Ravnenes hvisken. Bog 1"], original: [] },
}

const physicalWork = {
  ...workMock,
  workId: "work-of:870970-basis:12345678",
  manifestations: {
    ...workMock.manifestations,
    all: [physicalManifestation],
    bestRepresentation: physicalManifestation,
    latest: physicalManifestation,
  },
}

const fixturePatron: Patron = {
  name: "Test Bruger",
  isLocked: false,
  pickupBranchId: "DK-761500",
  emailAddress: "test@example.com",
  phoneNumber: "+4512345678",
  receiveSms: true,
}

const fixtureFaust = getFaustIdsFromManifestations([physicalManifestation])[0]

const fixtureAvailability: MaterialAvailability = {
  totalCopies: 14,
  reservationCount: 3,
  records: {
    [fixtureFaust]: {
      recordId: fixtureFaust,
      totalCopies: 14,
      availableCopies: 11,
      reservationCount: 3,
      reservable: true,
    },
  },
}

const wid = physicalWork.workId
const pid = physicalManifestation.pid

const fixtureBranch = { isilId: "DK-761500", title: "Hovedbiblioteket" }

const seedClient = ({
  patron,
  availability,
  reservations,
}: {
  patron?: Patron
  availability?: MaterialAvailability
  reservations?: Reservation[]
} = {}) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  client.setQueryData(useGetMaterialQuery.getKey({ wid }), { work: physicalWork })
  if (patron) client.setQueryData(patronQueryKey(), patron)
  // Must mirror the modal's own key: the work's physical record ids and the
  // (empty, unconfigured) branch blacklist.
  if (availability)
    client.setQueryData(
      materialAvailabilityQueryKey(wid, getFaustIdsFromManifestations([physicalManifestation])),
      availability
    )
  if (reservations) client.setQueryData(reservationsQueryKey(), reservations)
  // Seed the CMS branch lookup so both the form (patron's pickup branch) and
  // the receipt ("Bogen skal hentes på") render with a friendly name.
  client.setQueryData(branchTitleQueryKey(fixtureBranch.isilId), fixtureBranch.title)
  return client
}

const fixtureReservation: Reservation = {
  reservationId: 987654,
  recordId: "12345678",
  pickupBranchId: "DK-761500",
  numberInQueue: 3,
  state: "reserved",
  pickupDeadline: undefined,
  pickupNumber: undefined,
}

const storyServiceLayerConfig = {
  getBaseUrl: () => "https://fbs.example",
  getAuthHeader: () => "Bearer story-token",
}

const withQueryClient =
  (client: QueryClient) =>
  (Story: React.ComponentType): React.ReactElement => (
    <QueryClientProvider client={client}>
      <ServiceLayerProvider config={storyServiceLayerConfig}>
        <Story />
        {/* Non-dismissing so error toasts stay visible for review/snapshots. */}
        <Toaster duration={Infinity} />
      </ServiceLayerProvider>
    </QueryClientProvider>
  )

const meta = {
  title: "modals/ReservationModal",
  component: ReservationModal,
  parameters: { layout: "centered" },
} satisfies Meta<typeof ReservationModal>

export default meta
type TStory = StoryObj<typeof meta>

export const Default: TStory = {
  decorators: [
    withQueryClient(
      seedClient({ patron: fixturePatron, availability: fixtureAvailability, reservations: [] })
    ),
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}

export const DefaultDarkMode: TStory = {
  decorators: [
    withQueryClient(
      seedClient({ patron: fixturePatron, availability: fixtureAvailability, reservations: [] })
    ),
    darkModeDecorator,
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}

export const PatronWithoutContactInfo: TStory = {
  decorators: [
    withQueryClient(
      seedClient({
        patron: { ...fixturePatron, emailAddress: undefined, phoneNumber: undefined },
        availability: fixtureAvailability,
        reservations: [],
      })
    ),
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}

export const PatronWithoutEmail: TStory = {
  decorators: [
    withQueryClient(
      seedClient({
        patron: { ...fixturePatron, emailAddress: undefined },
        availability: fixtureAvailability,
        reservations: [],
      })
    ),
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}

export const PatronWithoutPhone: TStory = {
  decorators: [
    withQueryClient(
      seedClient({
        patron: { ...fixturePatron, phoneNumber: undefined },
        availability: fixtureAvailability,
        reservations: [],
      })
    ),
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}

// Failure: stories below stub the POST to return a failed result, then
// auto-click "Godkend reservering" so an error toast appears over the form.
// Each story exercises a different copy bucket (incl. the unknown fallback).
const errorStory = (reason: string): TStory => ({
  decorators: [
    withQueryClient(
      seedClient({ patron: fixturePatron, availability: fixtureAvailability, reservations: [] })
    ),
  ],
  beforeEach: () => {
    const original = window.fetch
    window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString()
      if (url.includes("/reservations/v2") && init?.method === "POST") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: false,
              reservationResults: [
                { recordId: "12345678", result: reason, reservationDetails: null },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )
        )
      }
      return original(input, init)
    }) as typeof fetch
    return () => {
      // Restore original fetch when story unmounts so other stories aren't affected.
      window.fetch = original
    }
  },
  play: async () => {
    // ResponsiveDialog renders to a portal, so the button is outside
    // canvasElement. Query against document.body via screen instead.
    const { screen, userEvent } = await import("@storybook/test")
    const button = await screen.findByRole("button", { name: /godkend reservering/i })
    await userEvent.click(button)
  },
  args: { open: true, onClose: () => {}, wid, pid },
})

export const ErrorAlreadyReserved = errorStory("already_reserved")
export const ErrorPatronIsBlocked = errorStory("patron_is_blocked")
export const ErrorMaterialNotReservable = errorStory("material_not_reservable")
export const ErrorExceedsMaxReservations = errorStory("exceeds_max_reservations")
export const ErrorUnknownReason = errorStory("some_undocumented_code")

// Receipt step is derived from server state: when a reservation for the
// manifestation already exists in cache, the modal renders the receipt
// instead of the form.
export const ReceiptStep: TStory = {
  decorators: [
    withQueryClient(
      seedClient({
        patron: fixturePatron,
        availability: fixtureAvailability,
        reservations: [fixtureReservation],
      })
    ),
  ],
  args: {
    open: true,
    onClose: () => {},
    wid,
    pid,
  },
}
