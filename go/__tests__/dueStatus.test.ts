import { describe, expect, it } from "vitest"

import { type TDueThresholds, dueStatus, getBiblioDueDate } from "@/lib/helpers/helper.due-status"

// Anchored to local noon so calendar-day counts are stable at any time of day.
const daysFromNow = (days: number) => {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

const thresholds: TDueThresholds = { warning: 7, danger: 0, renewalWindow: 7 }

describe("dueStatus", () => {
  it("grades a loan past its due date as overdue", () => {
    const status = dueStatus(daysFromNow(-1), thresholds)
    expect(status.state).toBe("overdue")
    expect(status.daysUntil).toBe(-1)
  })

  it("grades a loan due later today as due-today, not overdue", () => {
    expect(dueStatus(daysFromNow(0), thresholds).state).toBe("due-today")
  })

  it("grades a loan inside the warning threshold as due-soon", () => {
    expect(dueStatus(daysFromNow(1), thresholds).state).toBe("due-soon")
    // The threshold itself is inclusive.
    expect(dueStatus(daysFromNow(7), thresholds).state).toBe("due-soon")
  })

  it("grades a loan beyond the warning threshold as neutral", () => {
    expect(dueStatus(daysFromNow(8), thresholds).state).toBe("neutral")
  })

  it("reports days until the renewal window opens", () => {
    // Due in 9 days, window is 7 → renewable in 2 days.
    expect(dueStatus(daysFromNow(9), thresholds).daysUntilRenewable).toBe(2)
    // At the window edge renewal is allowed now.
    expect(dueStatus(daysFromNow(7), thresholds).daysUntilRenewable).toBe(0)
    // Overdue loans are well inside the window.
    expect(dueStatus(daysFromNow(-1), thresholds).daysUntilRenewable).toBeLessThan(0)
  })

  it("respects a configured danger threshold", () => {
    // With danger at 2, a loan due tomorrow already counts as overdue.
    expect(dueStatus(daysFromNow(1), { ...thresholds, danger: 2 }).state).toBe("overdue")
  })

  it("degrades an unparseable due date to neutral", () => {
    expect(dueStatus("", thresholds).state).toBe("neutral")
    expect(dueStatus("not-a-date", thresholds).state).toBe("neutral")
  })

  it("falls back to the configured thresholds when none are given", () => {
    expect(dueStatus(daysFromNow(1)).state).toBe("due-soon")
    expect(dueStatus(daysFromNow(30)).state).toBe("neutral")
  })
})

describe("getBiblioDueDate", () => {
  it.each([
    ["an older Biblio loan, ending at the end of the UTC day", "2026-11-20T23:59:59.999Z"],
    ["a Biblio loan ending at the end of the Danish winter day", "2026-11-20T22:59:59.999Z"],
  ])("gives the last day of %s", (_, end) => {
    expect(getBiblioDueDate(end)).toBe("2026-11-20")
  })

  it("gives the last day of a loan ending at the end of the Danish summer day", () => {
    expect(getBiblioDueDate("2026-06-20T21:59:59.999Z")).toBe("2026-06-20")
  })

  it("leaves an unparseable date for dueStatus to degrade", () => {
    expect(getBiblioDueDate("not a date")).toBe("not a date")
  })
})
