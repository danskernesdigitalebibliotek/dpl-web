import { TOKEN_LIBRARY_KEY, TOKEN_USER_KEY } from "../../../core/token";
import {
  LoanListPage,
  loanListStory
} from "../../../../cypress/page-objects/loan-list/LoanListPage";
import {
  biblioAudiobookLoanFactory,
  biblioLoanFactory
} from "../../../../cypress/factories/biblio/biblio.factory";
import { givenUserHasBiblioLoans } from "../../../../cypress/intercepts/biblio/biblio";
import { givenCatalogueKnowsNothing } from "../../../../cypress/intercepts/fbi/catalogueDetails";

// PubHub is shut down. A request that cannot reach it would end in the error
// boundary and take the whole loan list down, so the loan list must not ask.
// Publizon is stubbed as unreachable to show what such a request would do.
describe("Loan list when Publizon cannot be reached", () => {
  let publizonRequests = 0;

  beforeEach(() => {
    publizonRequests = 0;
    cy.window().then((win) => {
      cy.clock(new Date("2022-10-21T10:00:00.000").getTime(), ["Date"]);
      win.sessionStorage.setItem(TOKEN_LIBRARY_KEY, "random-token");
      win.sessionStorage.setItem(TOKEN_USER_KEY, "random-user-token");
    });

    cy.intercept("GET", "**/external/agencyid/patrons/patronid/v4**", {
      patron: { blockStatus: null }
    });
    cy.intercept("GET", "**/external/agencyid/patrons/patronid/loans/v2**", {
      statusCode: 200,
      body: []
    });

    ["**/v1/user/**", "**/v1/products/**", "**/v1/library/**"].forEach(
      (url) => {
        cy.intercept("GET", url, (req) => {
          publizonRequests += 1;
          req.destroy();
        });
      }
    );

    givenUserHasBiblioLoans([
      biblioLoanFactory.build(),
      biblioAudiobookLoanFactory.build()
    ]);

    cy.intercept("POST", "**/next/graphql*", {
      statusCode: 200,
      body: { data: null }
    });
    cy.intercept("POST", "**/next-present/graphql*", {
      statusCode: 200,
      body: { data: null }
    });
    cy.interceptGraphql({
      operationName: "GetCoversByPids",
      fixtureFilePath: "cover/cover.json"
    });
    cy.interceptGraphql({
      operationName: "GetBestRepresentationPidByIsbn",
      fixtureFilePath: "cover/cover-get-best-representation-by-isbn.json"
    });
    givenCatalogueKnowsNothing();

    new LoanListPage(loanListStory.withBiblioAdapter).visit([]);
    cy.wait("@biblioLoans");
    // Past React Query's three retries (1 s + 2 s + 4 s).
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(10000);
  });

  it("Still shows the Biblio loans", () => {
    cy.get(".loan-list-page").should("exist");
    cy.get(".list-reservation-container")
      .last()
      .find(".list-reservation")
      .should("have.length", 2);
  });

  it("Never tries to reach Publizon", () => {
    cy.get(".loan-list-page").should("exist");
    cy.then(() => expect(publizonRequests).to.equal(0));
  });
});
