import { differenceInCalendarDays } from "date-fns"

import goConfig from "@/lib/config/goConfig"

// How urgent a loan is, derived from its due date. The single home for the
// day-math and threshold rules; components only map `state` to presentation.
export type TDueState = "overdue" | "due-today" | "due-soon" | "neutral"

export type TDueThresholds = {
  // Days before due date where the loan warns.
  warning: number
  // Days before due date where the loan is due now / overdue.
  danger: number
  // Days before due date from which Cicero allows renewal.
  renewalWindow: number
}

export type TDueStatus = {
  state: TDueState
  // Calendar days until due (midnight boundaries, so a loan due tomorrow is
  // 1 all day); negative once overdue, 0 = due today.
  daysUntil: number
  // Days until the renewal window opens; 0 or less means renewable now.
  daysUntilRenewable: number
}

// Mirrors dpl-react's thresholds so status styling matches across platforms.
// Reads the sync resolver values; if a resolver ever goes async, this is the
// one place the compiler flags.
export const getLoanThresholds = (): TDueThresholds => ({
  warning: goConfig("loans.threshold.warning"),
  danger: goConfig("loans.threshold.danger"),
  renewalWindow: goConfig("loans.renewal-window"),
})

// A Biblio loan runs to the end of a day: the UTC date of its end timestamp.
// As a plain date it is shown and counted like a physical loan's, as in
// dpl-react. Unparseable input is returned as is, for dueStatus to degrade.
export const getBiblioDueDate = (end: string) => {
  const date = new Date(end)
  return Number.isNaN(date.getTime()) ? end : date.toISOString().slice(0, 10)
}

// Unparseable due dates yield NaN day counts and degrade to "neutral".
export const dueStatus = (
  dueDate: string,
  thresholds: TDueThresholds = getLoanThresholds()
): TDueStatus => {
  const daysUntil = differenceInCalendarDays(new Date(dueDate), new Date())
  const state: TDueState =
    daysUntil < thresholds.danger
      ? "overdue"
      : daysUntil === 0
        ? "due-today"
        : daysUntil <= thresholds.warning
          ? "due-soon"
          : "neutral"
  return { state, daysUntil, daysUntilRenewable: daysUntil - thresholds.renewalWindow }
}
