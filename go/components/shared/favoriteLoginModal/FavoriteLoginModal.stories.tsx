import type { Meta, StoryObj } from "@storybook/nextjs"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import FavoriteLoginModal from "@/components/shared/favoriteLoginModal/FavoriteLoginModal"
import type { TDplCmsPublicConfig } from "@/lib/config/dpl-cms/configSchemas"
import { DplCmsConfigContext } from "@/lib/providers/DplCmsConfigContextProvider"

const stubConfig: TDplCmsPublicConfig = {
  loginUrls: {
    adgangsplatformen: "https://example.test/login/adgangsplatformen",
    unilogin: "https://example.test/login/unilogin",
  },
  logoutUrls: { adgangsplatformen: null },
  libraryInfo: { name: "Storybook Bibliotek", baseURL: "https://example.test" },
  mapp: null,
  blacklistedAvailabilityBranches: [],
  biblio: { enabled: false, baseUrl: null, sdk: null },
  smsNotificationsEnabled: true,
}

const withConfig =
  (config: TDplCmsPublicConfig | null = stubConfig) =>
  (Story: React.ComponentType): React.ReactElement => (
    <DplCmsConfigContext.Provider value={config}>
      <Story />
    </DplCmsConfigContext.Provider>
  )

const meta = {
  title: "modals/FavoriteLoginModal",
  component: FavoriteLoginModal,
  parameters: { layout: "centered" },
  args: { open: true, onClose: () => {}, title: "Pippi Langstrømpe" },
} satisfies Meta<typeof FavoriteLoginModal>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [withConfig()],
}

export const DefaultDarkMode: Story = {
  decorators: [withConfig(), darkModeDecorator],
}

// Adgangsplatformen login URL missing -> the LoginPanel disables its button.
export const AdgangsplatformenUnavailable: Story = {
  decorators: [
    withConfig({ ...stubConfig, loginUrls: { adgangsplatformen: null, unilogin: null } }),
  ],
}
