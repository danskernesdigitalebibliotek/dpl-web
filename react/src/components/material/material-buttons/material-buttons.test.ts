describe("Material buttons", () => {
  it("Renders a clickable find on shelf button even if no materials are available", () => {
    cy.interceptRest({
      aliasName: "Availability",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath: "material/unavailability.json"
    });
    cy.visit(
      "/iframe.html?id=apps-material--default&viewMode=story&type=bog"
    ).scrollTo("bottom", { duration: 300 });

    cy.getBySel("material-description").scrollIntoView();

    cy.getBySel("availability-label").contains("bog").first().click();
    cy.getBySel("material-header-buttons-find-on-shelf")
      .should("exist")
      .and("be.enabled");
  });

  it("Doesn't render find on shelf button for online materials", () => {
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label").contains("e-bog").first().click();

    cy.getBySel("material-description").scrollIntoView();

    cy.getBySel("material-header-buttons-find-on-shelf").should("not.exist");
  });

  it("Renders a reservation button for physical materials with material type", () => {
    // Both physical editions can be reserved: the book and the audiobook on CD.
    cy.intercept("GET", "**/availability/v3?recordid=**", [
      {
        available: true,
        recordId: "52557240",
        reservable: true,
        reservations: 2
      },
      {
        available: true,
        recordId: "52643414",
        reservable: true,
        reservations: 0
      }
    ]);
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label").contains("bog").first().click();
    cy.getBySel("material-header-buttons-physical")
      .should("exist")
      .and("contain", "bog");
    cy.getBySel("availability-label")
      .contains("lydbog (cd-mp3)")
      .first()
      .click();
    cy.getBySel("material-header-buttons-physical")
      .should("exist")
      .and("contain", "lydbog (cd-mp3)");
  });

  it("Renders reservation button disabled if a material isn't reservable", () => {
    cy.interceptRest({
      aliasName: "Availability",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath: "material/unavailability.json"
    });
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 500 });

    cy.getBySel("availability-label").contains("bog").first().click();
    cy.getBySel("material-header-buttons-cant-reserve")
      .should("be.disabled")
      .and("contain", "Can't be reserved");
  });

  it("Renders the correct action button for ebooks", () => {
    cy.visit(
      "/iframe.html?id=apps-material--default&viewMode=story&type=e-bog"
    ).scrollTo("bottom", {
      duration: 1000
    });

    cy.getBySel("availability-label").contains("e-bog").first().click();
    cy.getBySel("material-header-author-text").scrollIntoView({
      duration: 300
    });

    cy.getBySel("material-header-buttons-online-internal-reader").contains(
      "Loan e-bog"
    );
  });

  it("Renders the correct action button for movies from filmstriben", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath: "material-buttons/material-buttons-movie-fbi-api.json"
    });

    cy.visit(
      "/iframe.html?id=apps-material--underverden&viewMode=story&type=film (online)"
    )
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label").contains("film (online)").first().click();
    cy.getBySel("material-header-buttons-online-external").contains(
      "Go to filmstriben"
    );
  });

  it("Renders the correct action button for articles", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath: "material-buttons/material-buttons-article-fbi-api.json"
    });

    cy.visit(
      "/iframe.html?id=apps-material--retriever&viewMode=story&type=artikel+%28online%29"
    )
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label").contains("artikel (online)");
    cy.getBySel("material-header-buttons-online-external").contains(
      "See online"
    );
  });

  it.skip("Renders the correct action button for online audio books", () => {
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label")
      .contains("lydbog (online)")
      .first()
      .click();
    cy.getBySel("material-buttons-online-external").contains("Listen online");
  });

  it.skip("Renders the correct action button for other online materials", () => {
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("availability-label").contains("musik").first().click();
    cy.getBySel("material-buttons-online-external").contains("See online");
  });

  it("Renders the correct action button for ordering digital articles", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath:
        "material-buttons/material-buttons-order-digital-fbi-api.json"
    });
    cy.interceptRest({
      aliasName: "UserInfo",
      url: "**/userinfo",
      fixtureFilePath: "material/userinfo.json"
    });
    cy.createFakeAuthenticatedSession();
    cy.visit(
      "/iframe.html?id=apps-material--digital&viewMode=story&type=artikel"
    )
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });
    cy.getBySel("material-header-buttons-online-digital-article").contains(
      "Order digital copy"
    );
  });

  it("Renders correct action button for ordering a physical article with 'DigitalArticle' access", () => {
    cy.interceptRest({
      aliasName: "Availability",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath:
        "material/availability-physical-article-with-digital-access.json"
    });
    cy.interceptRest({
      aliasName: "Holdings",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath:
        "material/holdings-periodical-article-with-digital-article-access.json"
    });
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath:
        "material-buttons/material-buttons-physical-article-digital-access-fbi-api.json"
    });
    cy.visit(
      "/iframe.html?id=apps-material--periodical-multiple-accesses&viewMode=story&type=tidsskrift"
    )
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });
    cy.getBySel("material-header-buttons-physical").contains(
      "Reserve tidsskrift"
    );
  });

  it("Renders the correct action button for ordering a 'DigitalArticle' with only physical access type", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath:
        "material-buttons/material-buttons-digital-article-with-physical-access-type-fbi-api.json"
    });
    cy.interceptRest({
      aliasName: "FBSPatron",
      url: "**fbs-openplatform.dbc.dk/external/agencyid/patrons/patronid/v4",
      fixtureFilePath: "cover/cover.json"
    });
    cy.interceptRest({
      aliasName: "UserInfo",
      url: "**/userinfo",
      fixtureFilePath: "material/userinfo.json"
    });
    cy.createFakeAuthenticatedSession();
    cy.visit(
      "/iframe.html?id=apps-material--digital&viewMode=story&type=artikel"
    )
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });
    cy.getBySel("material-header-buttons-online-digital-article").contains(
      "Order digital copy"
    );
    cy.getBySel("material-header-buttons-physical").should("not.exist");
  });

  it("Renders the correct action button for Retriever articles", () => {
    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath:
        "material-buttons/material-buttons-retriever-fbi-api.json"
    });
    cy.interceptRest({
      aliasName: "UserInfo",
      url: "**/userinfo",
      fixtureFilePath: "material/userinfo.json"
    });
    cy.createFakeAuthenticatedSession();
    cy.visit("/iframe.html?id=apps-material--retriever&viewMode=story")
      .getBySel("material-description")
      .scrollIntoView({ duration: 300 });

    cy.getBySel("material-header-buttons-online-retriever-article")
      .should("exist")
      .and("contain", "Read article");
  });

  it("Renders a disabled button for blocked users for physical works", () => {
    cy.interceptRest({
      aliasName: "user",
      url: "**/agencyid/patrons/patronid/v4",
      fixtureFilePath: "material/user-blocked.json"
    });
    cy.createFakeAuthenticatedSession();
    cy.visit("/iframe.html?id=apps-material--default&viewMode=story&type=bog")
      .getBySel("material-description")
      .scrollIntoView({ duration: 500 });

    cy.getBySel("material-header-buttons-physical-user-blocked")
      .should("be.visible")
      .and("contain", "User blocked")
      .and("be.disabled");
  });

  beforeEach(() => {
    cy.interceptRest({
      httpMethod: "POST",
      aliasName: "reservations",
      url: "**/patrons/patronid/reservations/**",
      fixtureFilePath: "material/reservations.json"
    });

    cy.interceptRest({
      aliasName: "holdings",
      url: "**/agencyid/catalog/holdingsLogistics/**",
      fixtureFilePath: "material/holdings.json"
    });

    cy.interceptRest({
      aliasName: "branches",
      url: "**/agencyid/branches",
      fixtureFilePath: "material/branches.json"
    });

    cy.interceptRest({
      aliasName: "user",
      url: "**/agencyid/patrons/patronid/v4",
      fixtureFilePath: "material/user.json"
    });

    cy.interceptRest({
      aliasName: "Availability",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath: "material/availability.json"
    });

    // Use middleware:true so these handlers run before any accumulated regular
    // handlers from previous specs, regardless of LIFO ordering.
    cy.interceptGraphql({
      operationName: "getReviewManifestations",
      fixtureFilePath: "material/reviews.json",
      middleware: true
    });

    cy.interceptGraphql({
      operationName: "getMaterialGlobally",
      fixtureFilePath: "material-buttons/material-buttons-fbi-api.json",
      middleware: true
    });

    cy.interceptGraphql({
      operationName: "WorkRecommendations",
      fixtureFilePath: "material/material-grid-related-recommendations.json",
      middleware: true
    });

    cy.interceptGraphql({
      operationName: "complexSearchWithPagination",
      fixtureFilePath:
        "material/material-grid-related-author-recommendations.json",
      middleware: true
    });

    cy.interceptGraphql({
      operationName: "GetCoversByPids",
      fixtureFilePath: "cover/cover.json",
      middleware: true
    });

    // Intercept like button
    cy.intercept("HEAD", "**/list/default/**", {
      statusCode: 404
    }).as("Favorite list service");

    // Intercept url "translation". The dpl-cms.local host resolves to a
    // private IP via /etc/hosts which Chrome bypasses the Cypress proxy for,
    // so cy.intercept cannot catch it. Instead stub fetch directly at the
    // browser level before the page loads.
    cy.on("window:before:load", (win) => {
      const originalFetch = win.fetch.bind(win);
      // eslint-disable-next-line no-param-reassign
      win.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.toString();
        if (url.includes("/dpl-url-proxy")) {
          return Promise.resolve(
            new win.Response(
              JSON.stringify({ data: { url: "http://www.example.com" } }),
              {
                status: 200,
                headers: { "Content-Type": "application/json" }
              }
            )
          );
        }
        return originalFetch(input, init);
      };
    });

    cy.interceptGraphql({
      operationName: "getMaterial",
      fixtureFilePath: "material-buttons/material-buttons-fbi-api.json"
    });
  });
});

export default {};
