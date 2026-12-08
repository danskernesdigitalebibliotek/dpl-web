import { afterEach } from "vitest"
import { commands } from "vitest/browser"

declare module "vitest/browser" {
  interface BrowserCommands {
    blockExternalRequests: () => Promise<void>
    takeExternalRequests: () => Promise<string[]>
  }
}

// Before the preview and the story file load, so requests they make while
// loading count too, against the file's first story.
await commands.blockExternalRequests()

// Registered before Argos' screenshot hook, so it runs after it, as Argos
// renders the story again for each mode.
afterEach(async () => {
  const urls = await commands.takeExternalRequests()
  if (urls.length > 0) {
    throw new Error(`The story loads files from outside the Storybook:\n${urls.join("\n")}`)
  }
})
