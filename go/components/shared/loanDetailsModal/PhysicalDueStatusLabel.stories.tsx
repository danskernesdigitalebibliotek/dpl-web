import type { Meta, StoryObj } from "@storybook/nextjs"

import { darkModeDecorator } from "@/.storybook/decorators"
import { daysFromNow } from "@/components/shared/digitalLoansModal/digitalLoansStoryFixtures"
import PhysicalDueStatusLabel from "@/components/shared/loanDetailsModal/PhysicalDueStatusLabel"

// The expanded due status used in the loan modals' list and material views.
// Due dates are relative to "now" (with a half-day offset so
// differenceInDays lands on whole days) to keep the rendered counts stable.
const meta = {
  title: "components/PhysicalDueStatusLabel",
  component: PhysicalDueStatusLabel,
  parameters: { layout: "centered" },
} satisfies Meta<typeof PhysicalDueStatusLabel>

export default meta
type TStory = StoryObj<typeof meta>

// Plain text with the deadline subline; no pill background.
export const Neutral: TStory = {
  args: { dueDate: daysFromNow(8) },
}

// Inside the warning threshold: soft orange pill.
export const DueSoon: TStory = {
  args: { dueDate: daysFromNow(5) },
}

// "Afleveres i dag" with the abbreviated absolute deadline.
export const DueToday: TStory = {
  args: { dueDate: daysFromNow(0) },
}

// "Afleveringsfristen er overskredet med X dage" / "Skulle afleveres …".
export const Overdue: TStory = {
  args: { dueDate: daysFromNow(-2) },
}

export const OverdueDarkMode: TStory = {
  decorators: [darkModeDecorator],
  args: { dueDate: daysFromNow(-2) },
}
