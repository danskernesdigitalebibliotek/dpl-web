import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"

import FavoriteLoginModal from "@/components/shared/favoriteLoginModal/FavoriteLoginModal"
import LoanLoginModal from "@/components/shared/loanLoginModal/LoanLoginModal"
import ReservationLoginModal from "@/components/shared/reservationModal/ReservationLoginModal"
import ReservationUniloginModal from "@/components/shared/reservationModal/ReservationUniloginModal"

const logIn = vi.fn()

vi.mock("@/hooks/useLoginRedirect", () => ({
  useLoginRedirect: () => ({
    loginUrls: {
      adgangsplatformen: "https://example.test/ap",
      unilogin: "https://example.test/uni",
    },
    logIn,
  }),
}))
vi.mock("@/components/shared/responsiveDialog/ResponsiveDialog", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))
vi.mock("@/lib/graphql/generated/fbi/graphql", () => ({
  useGetMaterialQuery: () => ({ data: undefined }),
}))

const WID = "work-of:870970-basis:1"
const PID = "870970-basis:1"
const modalProps = { open: true, onClose: () => {}, wid: WID, pid: PID }

const clickLogin = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

describe("login modals", () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  describe("LoanLoginModal", () => {
    it("logs in with Unilogin and returns to the loan modal", () => {
      render(<LoanLoginModal {...modalProps} />)

      clickLogin("Log ind med UNILogin")

      expect(logIn).toHaveBeenCalledWith("unilogin", {
        modal: "LoanMaterialModal",
        modalProps: { wid: WID, pid: PID },
      })
    })

    it("logs in with the library login and returns to the loan modal", () => {
      render(<LoanLoginModal {...modalProps} />)

      clickLogin("Log ind med bibliotekslogin")

      expect(logIn).toHaveBeenCalledWith("adgangsplatformen", {
        modal: "LoanMaterialModal",
        modalProps: { wid: WID, pid: PID },
      })
    })
  })

  describe("ReservationLoginModal", () => {
    it("logs in with the library login and returns to the reservation modal", () => {
      render(<ReservationLoginModal {...modalProps} />)

      clickLogin("Log ind med bibliotekslogin")

      expect(logIn).toHaveBeenCalledWith("adgangsplatformen", {
        modal: "ReservationModal",
        modalProps: { wid: WID, pid: PID },
      })
    })
  })

  describe("ReservationUniloginModal", () => {
    it("sends a Unilogin user to the library login and back to the reservation modal", () => {
      render(<ReservationUniloginModal {...modalProps} />)

      clickLogin("Log ind med bibliotekslogin")

      expect(logIn).toHaveBeenCalledWith("adgangsplatformen", {
        modal: "ReservationModal",
        modalProps: { wid: WID, pid: PID },
      })
    })
  })

  describe("FavoriteLoginModal", () => {
    it("logs in with the library login and returns to the page, with no modal", () => {
      render(<FavoriteLoginModal open onClose={() => {}} title="Pippi Langstrømpe" />)

      clickLogin("Log ind med bibliotekslogin")

      expect(logIn).toHaveBeenCalledWith("adgangsplatformen")
    })
  })
})
