import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono, Almendra } from "next/font/google"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const almendra = Almendra({
  weight: "700",
  variable: "--font-almendra",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Spyder - Web Security Platform",
  description:
    "Securing the web with real-time threat detection and prevention. Protect your applications with intelligent security insights.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${almendra.variable} antialiased`}>{children}</body>
    </html>
  )
}
