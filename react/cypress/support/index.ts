// According to the documentation of types and Cypress commands
// the namespace is declared like it is done here. Therefore we'll bypass errors about it.
/* eslint-disable @typescript-eslint/no-namespace */
import "@cypress/code-coverage/support";
import { hasOperationName } from "../utils/graphql-test-utils";
import { Operations } from "../../src/core/dbc-gateway/types";

// Install cypress-terminal-report logs collector
require("cypress-terminal-report/src/installLogsCollector")();

// AbortError is thrown deliberately when fetch requests are cancelled (e.g.
// when a new search supersedes an in-flight one). DbcGateWayHttpError appears
// in after-each teardown when gateway requests race with test cleanup. Neither
// signals a real test failure, so tell Cypress to ignore both.
Cypress.on("uncaught:exception", (err) => {
  if (err.name === "AbortError" || err.name === "DbcGateWayHttpError") {
    return false;
  }
  return true;
});

// Stop the whole run at the first failing test when run with
// --expose FAIL_FAST=1.
// A local run is usually about one broken thing, and letting the remaining
// tests play out only delays the output that says what broke. Off by default,
// so CI still runs every test.
if (Cypress.expose("FAIL_FAST")) {
  afterEach(function stopOnFirstFailure(this: Mocha.Context) {
    if (this.currentTest?.state === "failed") {
      (Cypress as unknown as { runner: { stop: () => void } }).runner.stop();
    }
  });
}

// Stub real FBI cover image bytes for every spec so tests never touch the live
// network. Specs that need a different stub can override with their own
// cy.intercept — the most-recently-registered intercept wins.
beforeEach(() => {
  cy.intercept("GET", "https://*.dbc.dk/images/**", {
    fixture: "cover/cover-placeholder.jpg"
  });
  // Publizon requests a spec does not stub get a plain refusal instead of
  // reaching PubHub, which is being shut down: a missing host would crash the
  // app into the error boundary, while a JSON error leaves the query empty.
  cy.intercept(
    { hostname: "pubhub-openplatform.dbc.dk" },
    { statusCode: 404, body: { code: 404, message: "Not stubbed" } }
  );
});

const TOKEN_LIBRARY_KEY = "library";
const TOKEN_USER_KEY = "user";

Cypress.Commands.add("createFakeLibrarySession", () => {
  // Since the user token is shared in storybook by setting it in sessionStorage
  // we can use that and fake that we have a library session
  // by using the same principle.
  // See libraryToken handling in .storybook/preview.js.
  window.sessionStorage.setItem(TOKEN_LIBRARY_KEY, "999");
});

Cypress.Commands.add("createFakeAuthenticatedSession", () => {
  // Since the user token is shared in storybook by setting it in sessionStorage
  // we can use that and fake that we have a inlogged user session
  // by using the same principle.
  // See userToken handling in .storybook/preview.js.
  window.sessionStorage.setItem(TOKEN_USER_KEY, "999");
});

/**
 * interceptGraphql is used to make a graphQLrequest that returns fixture data
 *
 * @param {Operations} operationName The name of the operation to be mocked.
 * @param {string} fixtureFilePath The path to the fixture file to use as response
 *
 */
type InterceptGraphqlParams = {
  operationName: Operations;
  fixtureFilePath?: string;
  body?: unknown;
  statusCode?: number;
  // When true, registers the handler as a Cypress middleware intercept so it
  // runs before ALL regular (non-middleware) intercepts regardless of LIFO
  // order. Use this when cross-spec intercept accumulation would otherwise
  // push this handler down the LIFO chain past the point where it is called.
  middleware?: boolean;
};
Cypress.Commands.add(
  "interceptGraphql",
  ({
    operationName,
    fixtureFilePath,
    body,
    statusCode = 200,
    middleware = false
  }: InterceptGraphqlParams) => {
    // Use **/graphql* (not **/next*/graphql) to match both next/graphql and
    // next-present/graphql. Cypress 15's LIFO handler chain is unreliable with
    // concurrent requests when using the narrower path pattern. The trailing *
    // matches the operation name we append as a query parameter.
    cy.intercept(
      {
        method: "POST",
        url: "**/graphql*",
        ...(middleware ? { middleware } : {})
      },
      (req) => {
        if (hasOperationName(req, operationName)) {
          if (fixtureFilePath) {
            req.reply({ fixture: fixtureFilePath, statusCode });
          } else if (body) {
            req.reply({ statusCode, body });
          } else {
            req.reply({ statusCode });
          }
        }
      }
    ).as(`${operationName} GraphQL operation`);
  }
);
/**
 * interceptRest is used to make a REST HTTP request that returns fixture data
 *
 * @param {string} aliasName The name of the alias to use for the request
 * @param {"GET" | "POST" | "PUT" | "DELETE"} httpMethod The HTTP method to intercept
 * @param {string} url The URL to intercept
 * @param {string} fixtureFilePath The path to the fixture file to use as response
 *
 */
type InterceptRestParams = {
  aliasName: string;
  httpMethod?: "GET" | "POST" | "PUT" | "DELETE";
  url: string;
  fixtureFilePath: string;
};
Cypress.Commands.add(
  "interceptRest",
  ({
    aliasName,
    httpMethod = "GET",
    url,
    fixtureFilePath
  }: InterceptRestParams) => {
    cy.fixture(fixtureFilePath)
      .then((result) => {
        cy.intercept(httpMethod, url, result);
      })
      .as(aliasName);
  }
);

// Data cy attribute selector helpers.
const visible = (checkVisible: boolean) => (checkVisible ? ":visible" : "");
Cypress.Commands.add(
  "getBySel",
  (selector: string, checkVisible: boolean = false) => {
    return cy.get(`[data-cy="${selector}"]${visible(checkVisible)}`);
  }
);
Cypress.Commands.add(
  "getBySelLike",
  (selector: string, checkVisible: boolean = false) => {
    return cy.get(`[data-cy*="${selector}"]${visible(checkVisible)}`);
  }
);
Cypress.Commands.add(
  "getBySelStartEnd",
  (
    startSelector: string,
    endSelector: string,
    checkVisible: boolean = false
  ) => {
    const v = visible(checkVisible);
    return cy.get(
      `[data-cy^="${startSelector}"]${v}[data-cy$="${endSelector}"]${v}`
    );
  }
);

/**
 * Check that an element contains all specified texts
 * @param texts Array of texts to check for
 * @example cy.get('.tags').shouldContainAll(['tag1', 'tag2', 'tag3'])
 */
Cypress.Commands.add(
  "shouldContainAll",
  { prevSubject: true },
  (subject, texts: string[]) => {
    cy.wrap(subject).within(() => {
      texts.forEach((text) => {
        cy.contains(text).scrollIntoView();
        cy.contains(text).should("be.visible");
      });
    });
    return cy.wrap(subject);
  }
);

/**
 * Mock geolocation
 * @param latitude Latitude to mock
 * @param longitude Longitude to mock
 * @example cy.mockGeolocation(55.9383, 12.3036) // Coordinates near Suomisvej 2, 3310 Ølsted
 */
Cypress.Commands.add(
  "mockGeolocation",
  (latitude: number, longitude: number) => {
    cy.window().then(($window) => {
      cy.stub($window.navigator.geolocation, "getCurrentPosition").callsFake(
        (callback) => {
          return callback({ coords: { latitude, longitude } });
        }
      );
    });
  }
);

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Pretend that a user is logged in.
       * @example cy.createFakeAuthenticatedSession()
       */
      createFakeLibrarySession(): void;
      createFakeAuthenticatedSession(): void;
      interceptGraphql(params: InterceptGraphqlParams): Chainable;
      interceptRest(params: InterceptRestParams): void;
      getBySel(selector: string, checkVisible?: boolean): Chainable;
      getBySelLike(selector: string, checkVisible?: boolean): Chainable;
      getBySelStartEnd(
        startSelector: string,
        endSelector: string,
        checkVisible?: boolean
      ): Chainable;
      /**
       * Check that an element contains all specified texts
       * @example cy.get('.tags').shouldContainAll(['tag1', 'tag2'])
       */
      shouldContainAll(texts: string[]): Chainable;
      mockGeolocation(latitude: number, longitude: number): void;
    }
  }
}
