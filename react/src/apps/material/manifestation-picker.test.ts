const retrieverArticlePid = "870971-avis:35731733";
const onlineArticlePid = "870971-avis:99999991";

const visitRetrieverStory = (query: string) =>
  cy.visit(
    `/iframe.html?args=&id=apps-material--retriever&viewMode=story&${query}`
  );

const accessUrl = (url: string) => ({
  __typename: "AccessUrl",
  origin: "Tidsskrift",
  url,
  loginRequired: false,
  status: "OK"
});

describe("Material - manifestation picker", () => {
  beforeEach(() => {
    cy.interceptGraphql({
      operationName: "GetCoversByPids",
      fixtureFilePath: "cover/cover.json"
    });
    cy.interceptRest({
      aliasName: "Availability",
      url: "**/availability/v3?recordid=**",
      fixtureFilePath: "material/availability.json"
    });
    cy.intercept("HEAD", "**/list/default/**", {
      statusCode: 404
    }).as("Favorite list service");
    // The "see online" button waits for its url to be translated.
    cy.interceptRest({
      aliasName: "UrlProxy",
      url: "**/dpl-url-proxy?url=**",
      fixtureFilePath: "material/dpl-url-proxy.json"
    });

    // A work with an older article read in Retriever and a newer one that
    // can be viewed on two sites.
    cy.fixture("material/retriever-fbi-api.json").then((fixture) => {
      const [retrieverArticle] = fixture.data.work.manifestations.all;
      const onlineArticle = {
        ...retrieverArticle,
        pid: onlineArticlePid,
        edition: { summary: "2020", publicationYear: { display: "2020" } },
        access: [
          accessUrl("https://www.example.com/article"),
          accessUrl("https://doi.org/10.1000/article")
        ]
      };
      const { work } = fixture.data;
      const workWithTwoArticles = {
        ...work,
        manifestations: {
          ...work.manifestations,
          all: [retrieverArticle, onlineArticle]
        }
      };

      cy.interceptGraphql({
        operationName: "getMaterial",
        body: { data: { ...fixture.data, work: workWithTwoArticles } }
      });
    });
  });

  it("shows the selected article's year and explains its access", () => {
    visitRetrieverStory(`manifestationId=${retrieverArticlePid}`);
    cy.wait("@getMaterial GraphQL operation");

    cy.getBySel("manifestation-picker-switch")
      .should("contain", "Edition")
      .and("contain", "Change edition or ordering option");
    cy.getBySel("material-header-help-text").should(
      "contain",
      "Read it here with the library's access."
    );
  });

  it("selects another article and access from the picker", () => {
    visitRetrieverStory(`manifestationId=${retrieverArticlePid}`);
    cy.wait("@getMaterial GraphQL operation");

    cy.getBySel("manifestation-picker-switch-button").click();
    cy.getBySel("manifestation-picker")
      .should("contain", "Editions and ordering options")
      .and("contain", "Newest edition first.");
    cy.contains("label", "See online at doi.org").click();
    cy.getBySel("manifestation-picker-confirm").click();

    cy.getBySel("manifestation-picker").should("not.exist");
    cy.location("search")
      .should("contain", `manifestationId=${onlineArticlePid}`)
      .and("contain", "access=external-link:doi.org");
    cy.getBySel("material-header-buttons-online-external").should(
      "contain",
      "See online"
    );
    cy.getBySel("material-header-help-text").should(
      "contain",
      "You will be sent to doi.org"
    );
  });

  it("keeps the selection when the picker is cancelled", () => {
    visitRetrieverStory(`manifestationId=${retrieverArticlePid}`);
    cy.wait("@getMaterial GraphQL operation");

    cy.getBySel("manifestation-picker-switch-button").click();
    cy.contains("label", "See online at doi.org").click();
    cy.getBySel("manifestation-picker-cancel").click();

    cy.location("search")
      .should("contain", `manifestationId=${retrieverArticlePid}`)
      .and("not.contain", "access=");
  });

  it("drops an access in the URL that the article does not have", () => {
    visitRetrieverStory(
      `manifestationId=${onlineArticlePid}&access=external-link%3Aevil.com`
    );
    cy.wait("@getMaterial GraphQL operation");

    cy.location("search")
      .should("contain", `manifestationId=${onlineArticlePid}`)
      .and("not.contain", "access=");
  });
});

export default {};
