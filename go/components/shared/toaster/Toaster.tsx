"use client"

import React from "react"
import {
  type ExternalToast,
  Toaster as Sonner,
  type ToasterProps,
  toast as sonnerToast,
} from "sonner"

import { Button } from "@/components/shared/button/Button"
import Icon from "@/components/shared/icon/Icon"

// A toast has a background and a text color (--toast-bg, --toast-fg), which
// its button uses the other way round. Variant colors follow the StatusLabel
// soft palette and are keyed off sonner's data-type attribute — attribute
// variants outrank the neutral base classes, so the winner doesn't depend on
// stylesheet order.
const Toaster = ({ toastOptions, style, ...props }: ToasterProps) => (
  <Sonner
    position="top-center"
    // Toasts drop in from the top and are dismissed by swiping up.
    swipeDirections={["top"]}
    // Widen sonner's 356px default; --width also drives its stacking and
    // swipe geometry, so override the variable rather than the class.
    style={{ "--width": "420px", ...style } as React.CSSProperties}
    // Suppress sonner's built-in type icons; icons are opt-in per toast
    // via the `withIcon` option below.
    icons={{
      info: null,
      warning: null,
      error: null,
      success: null,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        // pointer-events-auto keeps toasts swipeable while a Radix modal
        // locks pointer events on <body>.
        toast: `bg-(--toast-bg) text-(color:--toast-fg) text-typo-body-sm rounded-base pointer-events-auto
          flex w-[var(--width)] items-center gap-4 px-6 py-5 shadow-lg
          [--toast-bg:var(--background)] [--toast-fg:var(--foreground)]
          data-[type=error]:[--toast-bg:var(--error-red-100)]
          data-[type=error]:[--toast-fg:var(--error-red-400)]
          data-[type=success]:[--toast-bg:var(--success-green-100)]
          data-[type=success]:[--toast-fg:var(--success-green-500)]
          data-[type=warning]:[--toast-bg:var(--warning-orange-100)]
          data-[type=warning]:[--toast-fg:var(--warning-orange-400)]`,
        // Unstyled toasts lose sonner's flex-1 on the content wrapper, so
        // without it the content is only as wide as its text.
        content: "min-w-0 flex-1",
        icon: "shrink-0",
      },
      ...toastOptions,
    }}
    {...props}
  />
)

type ToastType = "info" | "warning" | "error" | "success"

const typeIcons: Record<ToastType, React.ReactNode> = {
  info: <Icon name="alert" className="h-6 w-6" />,
  warning: <Icon name="alert" className="h-6 w-6" />,
  error: <Icon name="alert" className="h-6 w-6" />,
  success: <Icon name="check" className="h-6 w-6" />,
}

type ToastButton = {
  label: string
  onClick: () => void
}

type ToastOptions = Omit<ExternalToast, "action"> & {
  // Toasts render without an icon by default; opt in to the variant's icon.
  withIcon?: boolean
  // A button for the user to act on the toast, e.g. to undo. It does not
  // dismiss the toast; onClick does that, if needed.
  button?: ToastButton
}

// A toast with a button has the text on the left and the button on the right.
const ToastWithButton = ({
  message,
  button,
}: {
  message: React.ReactNode
  button: ToastButton
}) => (
  <div className="flex w-full items-center justify-between gap-4">
    <span>{message}</span>
    <Button
      size="sm"
      className="border-(color:--toast-fg) bg-(color:--toast-fg) text-(color:--toast-bg)"
      onClick={button.onClick}>
      {button.label}
    </Button>
  </div>
)

const show = (
  type: ToastType,
  message: React.ReactNode,
  { withIcon, button, ...options }: ToastOptions = {}
) =>
  sonnerToast[type](button ? <ToastWithButton message={message} button={button} /> : message, {
    ...(withIcon && { icon: typeIcons[type] }),
    ...options,
  })

const toast = {
  info: (message: React.ReactNode, options?: ToastOptions) => show("info", message, options),
  warning: (message: React.ReactNode, options?: ToastOptions) => show("warning", message, options),
  error: (message: React.ReactNode, options?: ToastOptions) => show("error", message, options),
  success: (message: React.ReactNode, options?: ToastOptions) => show("success", message, options),
  dismiss: sonnerToast.dismiss,
}

export { Toaster, toast }
