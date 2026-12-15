import getMaterial from "../factories/fbi/getMaterial"
import { mockFrontpage } from "../support/mocks"

describe("Create loan UI Tests", () => {
  beforeEach(() => {
    mockFrontpage()

    cy.visit("/")
  })

  it("Navigate to material page ", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      data: getMaterial.build(),
    })

    cy.visit("/work/work-of%3A870970-basis%3A136817027")
  })

  it("Navigate to loanable digital material and preview a loan", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      data: getMaterial.build(),
    })

    cy.visit("/work/work-of%3A870970-basis%3A136817027")

    // Selected by label: the tab order follows the work's material types.
    cy.get("[data-cy='slide-select-option']").contains("E-bog").click()

    // Names the selected type, so a wrong tab is reported as such.
    cy.url().should("include", "type=EBOOK")

    // Find the try ebook button using its text
    cy.contains("Prøv e-bog").click()

    // Check if user is on the ebook preview page
    cy.url().should("include", "/work/work-of%3A870970-basis%3A136817027/read")
  })

})
