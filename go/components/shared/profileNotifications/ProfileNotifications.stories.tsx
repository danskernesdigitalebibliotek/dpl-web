import type { Meta, StoryObj } from "@storybook/nextjs"
import React from "react"

import { darkModeDecorator } from "@/.storybook/decorators"
import {
  ProfileNotificationsSkeleton,
  ProfileNotificationsView,
  type TNotification,
} from "@/components/shared/profileNotifications/ProfileNotifications"

const meta = {
  title: "profile/ProfileNotifications",
  component: ProfileNotificationsView,
  parameters: { layout: "fullscreen" },
  // Same page context as ProfilePageLayout, so the section gets the grid
  // column span and max-width it has on the profile page.
  decorators: [
    Story => (
      <div className="content-container grid-go w-full py-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProfileNotificationsView>

export default meta
type TStory = StoryObj<typeof meta>

// Every notification the bar can produce, mirroring the copy the data
// wiring builds: unpaid overdue fees, compensation for lost/damaged
// materials, reservations ready for pickup, overdue physical loans and
// loans due soon.
const allNotifications: TNotification[] = [
  {
    key: "fees",
    status: "error",
    label: "Mangler betaling",
    title: "Der mangler at blive betalt 58 kr.",
    body: "Du har afleveret nogle bøger for sent på biblioteket. Få hjælp fra en voksen.",
    action: { label: "Vis gebyrer", onClick: () => {} },
  },
  {
    key: "compensation",
    status: "error",
    label: "Mangler betaling",
    title: "Der mangler at blive betalt 125 kr. i erstatning",
    body: "Det sker, når en bog bliver væk, går i stykker eller ikke bliver afleveret. Få hjælp fra en voksen.",
    action: { label: "Vis erstatning", onClick: () => {} },
  },
  {
    key: "ready",
    status: "success",
    label: "Klar til dig",
    title: "1 bog er klar til afhentning på biblioteket",
    action: { label: "Vis reserveringer", onClick: () => {} },
  },
  {
    key: "overdue",
    status: "error",
    label: "Frist overskredet",
    title: "1 bog mangler at blive afleveret på biblioteket",
    action: { label: "Vis bøger", onClick: () => {} },
  },
  {
    key: "due-soon",
    status: "warning",
    label: "Lån udløber",
    title: "2 bøger skal snart afleveres på biblioteket",
    action: { label: "Vis bøger", onClick: () => {} },
  },
]

export const Default: TStory = {
  args: { notifications: allNotifications },
}

export const DefaultDarkMode: TStory = {
  decorators: [darkModeDecorator],
  args: { notifications: allNotifications },
}

export const SingleNotification: TStory = {
  args: { notifications: allNotifications.slice(1, 2) },
}

// No fees, nothing ready, nothing due: the encouraging empty state.
export const Empty: TStory = {
  args: { notifications: [] },
}

export const EmptyDarkMode: TStory = {
  decorators: [darkModeDecorator],
  args: { notifications: [] },
}

// A failed fetch never claims "all clear" — it says so honestly.
export const Error: TStory = {
  args: { notifications: [], hasError: true },
}

export const Skeleton: TStory = {
  args: { notifications: [] },
  render: () => <ProfileNotificationsSkeleton />,
}
