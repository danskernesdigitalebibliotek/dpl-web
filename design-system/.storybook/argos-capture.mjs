// Screenshots every story of the static Storybook in storybook-static/ into
// ./screenshots for Argos, as Storybook's test runner did before it stopped
// supporting Storybook 11:
//
//   node .storybook/argos-capture.mjs [path...]
//
// Paths limit the capture to story files under them. Stories are rendered on
// Storybook's own page, one page per story file, like the test runner did.
import { argosScreenshot } from "@argos-ci/playwright";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import {
  assertNoExternalRequests,
  blockExternalRequests,
} from "./external-requests.mjs";

const paths = process.argv.slice(2);

// Playwright's default viewport, which the test runner rendered stories at.
const defaultViewport = { width: 1280, height: 720 };
// Pages captured at the same time.
const concurrency = Number(process.env.CONCURRENCY ?? 4);
// Grayscale antialiasing without hinting, as Argos recommends, so text
// renders the same from run to run.
const launchOptions = {
  args: ["--disable-lcd-text", "--font-render-hinting=none"],
};

const contentTypes = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

/**
 * Serves storybook-static/. Listens on every interface, as the browser may
 * run in another container.
 */
const serveStorybook = () =>
  new Promise((resolve) => {
    const root = "storybook-static";
    const server = createServer((request, response) => {
      const path = normalize(
        decodeURIComponent(new URL(request.url, "http://x").pathname),
      );
      let file = join(root, path);
      if (existsSync(file) && statSync(file).isDirectory()) {
        file = join(file, "index.html");
      }
      if (!file.startsWith(root) || !existsSync(file)) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, {
        "Content-Type":
          contentTypes[extname(file)] ?? "application/octet-stream",
      });
      createReadStream(file).pipe(response);
    });
    server.listen(0, () => resolve(server));
  });

/**
 * Renders a story on the page, or the current story again with the given
 * globals, and waits until Storybook has rendered it and run its play
 * function.
 */
const renderStory = (page, storyId, globals) =>
  page.evaluate(
    ({ storyId, globals }) =>
      new Promise((resolve, reject) => {
        const { channel } = window.__STORYBOOK_PREVIEW__;
        const failures = [
          "storyErrored",
          "storyThrewException",
          "playFunctionThrewException",
          "storyMissing",
        ];
        const listeners = [
          ["storyRendered", () => done(resolve)],
          ...failures.map((event) => [
            event,
            (error) =>
              done(() =>
                reject(
                  new Error(
                    `${event}: ${error?.description ?? error?.message ?? storyId}`,
                  ),
                ),
              ),
          ]),
        ];
        const done = (settle) => {
          listeners.forEach(([event, listener]) =>
            channel.off(event, listener),
          );
          settle();
        };
        listeners.forEach(([event, listener]) => channel.on(event, listener));
        if (globals) {
          const { initialGlobals } = channel.last("globalsUpdated")?.[0] ?? {};
          channel.emit("updateGlobals", {
            globals: { ...initialGlobals, ...globals },
          });
          // Unchanged globals render nothing.
          setTimeout(() => done(resolve), 2000);
        } else {
          channel.emit("setCurrentStory", { storyId, viewMode: "story" });
        }
      }),
    { storyId, globals },
  );

/**
 * Loads, as the test runner did, the story's parameters from the page.
 */
const getParameters = (page, storyId) =>
  page.evaluate(async (storyId) => {
    const story = await window.__STORYBOOK_PREVIEW__.storyStoreValue.loadStory({
      storyId,
    });
    return JSON.parse(JSON.stringify(story.parameters));
  }, storyId);

// Waits like the test runner's waitForPageReady.
const waitForPageReady = async (page) => {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
};

const setViewportSize = async (page, size) => {
  await page.setViewportSize(size);
  await page.waitForFunction(
    ({ width, height }) =>
      window.innerWidth === width && window.innerHeight === height,
    size,
  );
};

/**
 * Screenshots the story once for each mode in its `argos` parameter, at the
 * size of the mode's viewport, as @argos-ci/storybook did.
 */
const screenshotStory = async (page, story) => {
  const parameters = await getParameters(page, story.id);
  const modes = parameters.argos?.modes ?? { "": {} };
  for (const [mode, globals] of Object.entries(modes)) {
    if (globals.disabled) {
      continue;
    }
    if (mode) {
      await renderStory(page, story.id, globals);
    }
    const styles = parameters.viewport?.options?.[globals.viewport]?.styles;
    await setViewportSize(
      page,
      styles
        ? { width: parseInt(styles.width), height: parseInt(styles.height) }
        : defaultViewport,
    );
    await waitForPageReady(page);
    await argosScreenshot(
      page,
      mode ? `${story.id} mode-[${mode}]` : story.id,
      {
        stabilize: { waitForAriaBusy: false },
      },
    );
    await setViewportSize(page, defaultViewport);
  }
};

const captureFile = async (browser, storybookUrl, stories) => {
  const failures = [];
  const page = await browser.newPage({ viewport: defaultViewport });
  try {
    await blockExternalRequests(page);
    await page.goto(new URL("iframe.html", storybookUrl).href);
    await page.evaluate(() => window.__STORYBOOK_PREVIEW__.ready());
    for (const story of stories) {
      try {
        await blockExternalRequests(page);
        await renderStory(page, story.id);
        await screenshotStory(page, story);
        // After the screenshots, as each mode renders the story again.
        assertNoExternalRequests(page);
        console.log(`✓ ${story.id}`);
      } catch (error) {
        console.log(`✗ ${story.id}`);
        failures.push({ story, error });
      }
    }
  } finally {
    await page.close();
  }
  return failures;
};

const server = await serveStorybook();
const storybookUrl = `http://${process.env.STORYBOOK_HOST ?? "localhost"}:${server.address().port}/`;
// external-requests.mjs reads the Storybook's origin from here, where the
// test runner set it.
process.env.TARGET_URL = storybookUrl;

// Set when the browser runs in the Playwright container, so screenshots
// taken on any machine render like CI's.
const playwrightServer = process.env.PLAYWRIGHT_SERVER;
const browser = playwrightServer
  ? await chromium.connect(
      `${playwrightServer}?launch-options=${encodeURIComponent(JSON.stringify(launchOptions))}`,
    )
  : await chromium.launch(launchOptions);

const index = await (await fetch(new URL("index.json", storybookUrl))).json();
const files = new Map();
for (const entry of Object.values(index.entries)) {
  const included =
    entry.type === "story" &&
    // For stories that cannot be screenshotted reliably at all.
    !entry.tags?.includes("skip-ui-tests") &&
    (paths.length === 0 ||
      paths.some((path) =>
        entry.importPath.startsWith(`./${normalize(path)}`),
      ));
  if (included) {
    files.set(entry.importPath, [
      ...(files.get(entry.importPath) ?? []),
      entry,
    ]);
  }
}

const queue = [...files.values()];
const failures = [];
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      failures.push(
        ...(await captureFile(browser, storybookUrl, queue.shift())),
      );
    }
  }),
);
await browser.close();
server.close();

for (const { story, error } of failures) {
  console.error(`\n✗ ${story.id} (${story.importPath})\n${error.message}`);
}
const count = [...files.values()].flat().length;
console.log(`\n${count - failures.length} of ${count} stories captured.`);
process.exit(failures.length > 0 ? 1 : 0);
