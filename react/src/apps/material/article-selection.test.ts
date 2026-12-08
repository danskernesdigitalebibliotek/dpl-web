const retrieverArticlePid = "870971-avis:35731733";
const onlineArticlePid = "870971-avis:99999991";

const visitRetrieverStory = (query: string) =>
  cy.visit(
    `/iframe.html?args=&id=apps-material--retriever&viewMode=story&${query}`
  );

describe("Material - article selection", () => {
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
    // can only be viewed online.
    cy.fixture("material/retriever-fbi-api.json").then((fixture) => {
      const [retrieverArticle] = fixture.data.work.manifestations.all;
      const onlineArticle = {
        ...retrieverArticle,
        pid: onlineArticlePid,
        edition: { summary: "2020", publicationYear: { display: "2020" } },
        access: [
          {
            __typename: "AccessUrl",
            origin: "www.example.com",
            url: "https://www.example.com/article",
            loginRequired: false,
            status: "OK"
          }
        ]
      };
      const { work } = fixture.data;
      const workWithTwoArticles = {
        ...work,
        manifestations: {
          ...work.manifestations,
          all: [onlineArticle, retrieverArticle]
        }
      };

      cy.interceptGraphql({
        operationName: "getMaterial",
        body: { data: { ...fixture.data, work: workWithTwoArticles } }
      });
    });
  });

  it("exchanges an article type for the article read in Retriever", () => {
    visitRetrieverStory("type=artikel");
    cy.wait("@getMaterial GraphQL operation");

    cy.location("search")
      .should("contain", `manifestationId=${retrieverArticlePid}`)
      .and("not.contain", "type=");
    cy.getBySel("material-header-buttons-online-retriever-article")
      .should("be.visible")
      .and("contain", "Read article");
  });

  it("shows the article named in the URL", () => {
    visitRetrieverStory(`manifestationId=${onlineArticlePid}`);
    cy.wait("@getMaterial GraphQL operation");

    cy.getBySel("material-header-buttons-online-external")
      .should("be.visible")
      .and("contain", "See online");

    cy.scrollTo("bottom");
    cy.getBySel("material-details-disclosure").click();
    cy.get(".list-description__item")
      .contains("Edition")
      .next()
      .should("contain.text", "2020");
  });

  it("falls back to the default article when the URL names another work's", () => {
    visitRetrieverStory("manifestationId=870970-basis:00000000");
    cy.wait("@getMaterial GraphQL operation");

    cy.location("search").should(
      "contain",
      `manifestationId=${retrieverArticlePid}`
    );
  });
});

export default {};
