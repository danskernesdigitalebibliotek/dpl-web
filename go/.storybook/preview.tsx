import type { Preview } from "@storybook/nextjs-vite"
import { MotionGlobalConfig } from "framer-motion"
import MockDate from "mockdate"
import { DM_Sans } from "next/font/google"
import { useEffect } from "react"

import "@/styles/globals.css"

import { toast } from "../components/shared/toaster/Toaster"
import { useDarkMode, useLightMode } from "../lib/helpers/helper.theme"
import { closeModal } from "../store/modal.store"
import { themeStore } from "../store/theme.store"
import { isArgosCapture } from "./visual/user-agent.mjs"

// Freeze "now" so date-derived UI (due dates, countdowns, pickup deadlines)
// renders identically in every visual regression test instead of drifting
// day by day. Story fixtures compute dates relative to this frozen date.
MockDate.set("2026-06-15T12:00:00")

// framer-motion animates rotation, scale and position in JavaScript, which
// Argos's screenshots catch mid-animation. Jump every animation to its end.
if (isArgosCapture()) {
  MotionGlobalConfig.skipAnimations = true

  // Argos hides scrollbars just before the screenshot, which widens the page
  // after keen-slider measured its slides. Hide them from the start instead,
  // with the same rule as Argos.
  const style = document.createElement("style")
  style.textContent = "::-webkit-scrollbar { display: none !important; }"
  document.head.appendChild(style)
}

// When adding or changing fonts, remember to update the imports in the Layout file
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})

// The widths visual regression tests capture every story at.
const visualTestModes = {
  mobile: {
    viewport: "sm",
  },
  desktop: {
    viewport: "xl",
  },
}

const preview: Preview = {
  beforeEach: ({ parameters }) => {
    // The modal, toast and theme stores outlive a render, and the theme store
    // also persists in localStorage. Reset what a previous render or story
    // left, so every story starts closed and in light mode.
    closeModal()
    toast.dismiss()
    if (themeStore.getSnapshot().context.theme === "dark") {
      themeStore.trigger.toggleTheme()
    }

    // Storybook lays a story out with classes on the body of its preview,
    // which Vitest does not render. Set them for the stories Vitest runs, which
    // Storybook flags as portable, so the tests see them as Storybook shows them.
    if (!parameters["__isPortableStory"]) {
      return undefined
    }
    const classes = ["sb-show-main", `sb-main-${parameters.layout ?? "padded"}`]
    document.body.classList.add(...classes)
    return () => document.body.classList.remove(...classes)
  },
  afterEach: async ({ parameters }) => {
    // Let the browser render the story before the tests check it. Axe measured
    // a dark mode story's colours against the light page it replaced.
    if (parameters["__isPortableStory"]) {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    nextjs: {
      appDirectory: true,
    },
    viewport: {
      options: {
        sm: {
          name: "Small",
          styles: { width: "640px", height: "900px" },
        },
        md: {
          name: "Medium",
          styles: { width: "768px", height: "900px" },
        },
        lg: {
          name: "Large",
          styles: { width: "1024px", height: "900px" },
        },
        xl: {
          name: "Extra large",
          styles: { width: "1280px", height: "900px" },
        },
        "2xl": {
          name: "2 Extra large",
          styles: { width: "1536px", height: "900px" },
        },
      },
    },
    argos: {
      // Without the accessibility check after each mode's render. Argos does
      // not wait for it, and Storybook reloads the page when the next story
      // starts while it runs, as it does for 500 ms with a cross-origin iframe.
      modes: {
        mobile: { ...visualTestModes.mobile, a11y: { manual: true } },
        desktop: { ...visualTestModes.desktop, a11y: { manual: true } },
      },
      // Default crops to the component at 2x zoom, collapsing fullscreen
      // layouts. Capture the full page.
      fitToContent: false,
    },
    a11y: {
      // Fail the story's test on violations. The visual suite leaves them to
      // the accessibility suite.
      test: isArgosCapture() ? "off" : "error",
    },
  },
  decorators: [
    // 👇 Defining the decorator in the preview file applies it to all stories
    (Story, { parameters }) => {
      // Set the default theme to light mode
      useLightMode()
      // Add dark mode to the context of the story. This can be called later in the story decorator.
      const params = { useDarkMode, ...parameters }

      // Apply the font variable to <html> so portalled content (modals, drawers,
      // sheets) renders with the correct font.
      useEffect(() => {
        const root = document.documentElement
        root.classList.add(dmSans.variable, "antialiased")
        return () => {
          root.classList.remove(dmSans.variable, "antialiased")
        }
      }, [])

      return (
        <div className={`${dmSans.variable} antialiased`}>
          <Story {...params} />
        </div>
      )
    },
  ],
}

export default preview
