import "./globals.css"

import { Analytics } from "@vercel/analytics/next"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import type React from "react"

import { MuiProvider } from "@/components/mui-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "SeatConfig - Car Seat Cover Customizer",
  description: "Customize your car seat covers with our interactive 3D configurator",
  icons: {
    icon: "/icon.svg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MuiProvider>{children}</MuiProvider>
        <Analytics />
      </body>
    </html>
  )
}
