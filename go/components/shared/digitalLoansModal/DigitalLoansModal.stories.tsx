import type { Meta, StoryObj } from "@storybook/nextjs"

import DigitalLoansModal from "@/components/shared/digitalLoansModal/DigitalLoansModal"
import {
  fixtureBiblioLoans,
  fixtureMergedWorks,
  fixtureWorks,
  loanListResult,
  seedClient,
  withQueryClient,
} from "@/components/shared/digitalLoansModal/digitalLoansStoryFixtures"
import { buildSelectedLoan } from "@/lib/helpers/helper.patron"

// The digital loans modal is one dialog with internal views: the loan list,
// the "Dit lån" details, and (for audiobooks) the player. Navigation between
// views slides directionally; modals are never stacked.
const meta = {
  title: "modals/DigitalLoansModal",
  component: DigitalLoansModal,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof DigitalLoansModal>

export default meta
type TStory = StoryObj<typeof meta>

const baseArgs = {
  open: true,
  onClose: () => {},
  works: fixtureWorks,
  loanData: loanListResult,
}

// The list view: one row per loan with cover, title, author and expiry
// status, sorted soonest-expiring first (the fixtures are unordered, so the
// "BLÅ" title expiring in 2 days lands second). Opened via "Vis alle" in
// the loans overview.
export const List: TStory = {
  decorators: [withQueryClient(seedClient())],
  args: baseArgs,
}

// Clicking a row slides forward to the "Dit lån" details. The header gains a
// back button (returning to the list) and the actions footer slides in with
// the primary action — "Læs e-bog" for this e-book loan.
export const LoanDetails: TStory = {
  decorators: [withQueryClient(seedClient())],
  args: baseArgs,
  play: async () => {
    const { screen, userEvent } = await import("@storybook/test")
    const [firstRow] = await screen.findAllByText("Dette er titlen på en e-bog")
    await userEvent.click(firstRow)
    await screen.findByRole("heading", { name: "Dit lån" })
  },
}

// Opened directly on a loan (clicking a slider card): the list was never
// shown, so the details view has no back button — closing is the only exit.
export const OpenedFromCard: TStory = {
  decorators: [withQueryClient(seedClient())],
  args: {
    ...baseArgs,
    initialLoan: buildSelectedLoan(fixtureWorks[0], loanListResult),
  },
}

// An audiobook loan carries a "Lyt til lydbog" action instead of the read
// link. Clicking it slides forward to the in-modal player view; the back
// button returns to the details.
export const Player: TStory = {
  // Its screenshot shows Publizon's player or not, as fast as Publizon answers.
  tags: ["skip-ui-tests"],
  decorators: [withQueryClient(seedClient())],
  args: {
    ...baseArgs,
    initialLoan: buildSelectedLoan(fixtureWorks[1], loanListResult),
  },
  play: async () => {
    const { screen, userEvent } = await import("@storybook/test")
    const listenButton = await screen.findByRole("button", { name: /lyt til lydbog/i })
    await userEvent.click(listenButton)
    await screen.findByRole("heading", { name: /lyt til lydbog/i })
  },
}

// With the Biblio adapter switched on, both providers' loans show in one
// list, sorted by expiry across providers: the Biblio e-book (expiring
// tomorrow) lands between the Publizon fixtures. Publizon loans stay until
// they expire — the coexistence the rollout depends on.
// TODO(publizon-sunset): remove when the Publizon API is phased out — there
// is no coexistence left to show; the Publizon fixtures and stories go with
// it, and the biblio fixtures become the default.
export const MergedWithBiblioLoans: TStory = {
  decorators: [withQueryClient(seedClient())],
  args: {
    ...baseArgs,
    works: fixtureMergedWorks,
    biblioLoans: fixtureBiblioLoans,
  },
}

// The details view of a Biblio loan: same layout as a Publizon loan, but the
// primary action opens the WeDoBooks reader (?loanId=) instead of pubhub's
// (?orderId=) — the loan decides the reader.
export const BiblioLoanDetails: TStory = {
  decorators: [withQueryClient(seedClient())],
  args: {
    ...baseArgs,
    works: fixtureMergedWorks,
    biblioLoans: fixtureBiblioLoans,
    initialLoan: buildSelectedLoan(fixtureMergedWorks[5], loanListResult, fixtureBiblioLoans),
  },
}
