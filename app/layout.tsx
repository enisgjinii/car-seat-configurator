import "./globals.css"

import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import type React from "react"

import ThemeRegistry from "@/components/ThemeRegistry/ThemeRegistry"

export const metadata: Metadata = {
  title: "MySeat - Car Seat Cover Customizer",
  description: "Customize your car seat covers with our interactive 3D configurator",
  metadataBase: new URL("https://myseat.com"),
  openGraph: {
    title: "MySeat - Car Seat Cover Customizer",
    description: "Customize your car seat covers with our interactive 3D configurator",
    url: "https://myseat.com",
    siteName: "MySeat",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MySeat - Car Seat Cover Customizer",
    description: "Customize your car seat covers with our interactive 3D configurator",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
    other: {
      rel: "apple-touch-icon-precomposed",
      url: "/logo.jpg",
    },
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#ffffff",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
        <Analytics />
      </body>
    </html>
  )
}
