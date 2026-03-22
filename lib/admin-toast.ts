"use client"

import { toast } from "sonner"

import { getErrorMessage } from "@/lib/admin-utils"

export const ADMIN_ERROR_REPORT_EMAIL = "egjini17@gmail.com"

type AdminErrorToastOptions = {
  context?: string
  description?: string
}

function buildAdminErrorDetails(message: string, context?: string) {
  const lines = [
    `Message: ${message}`,
    `Time: ${new Date().toISOString()}`,
    `Page: ${globalThis.location.href}`,
  ]

  if (context) {
    lines.splice(1, 0, `Context: ${context}`)
  }

  return lines.join("\n")
}

async function copyAdminErrorDetails(details: string) {
  await navigator.clipboard.writeText(details)
  toast.success("Error details copied")
}

function emailAdminErrorDetails(message: string, details: string) {
  const subject = encodeURIComponent(`Admin error report: ${message}`)
  const body = encodeURIComponent(details)
  globalThis.location.href = `mailto:${ADMIN_ERROR_REPORT_EMAIL}?subject=${subject}&body=${body}`
}

export function showAdminErrorToast(
  error: unknown,
  fallback: string,
  options?: AdminErrorToastOptions
) {
  const message = getErrorMessage(error, fallback)
  const details = buildAdminErrorDetails(message, options?.context)

  toast.error(message, {
    description:
      options?.description || `Copy the details or email them to ${ADMIN_ERROR_REPORT_EMAIL}.`,
    duration: 10_000,
    cancel: {
      label: "Copy",
      onClick: () => {
        copyAdminErrorDetails(details).catch(() => {
          toast.error("Could not copy error details")
        })
      },
    },
    action: {
      label: "Email",
      onClick: () => {
        emailAdminErrorDetails(message, details)
      },
    },
  })
}
