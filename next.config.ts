import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The development badge otherwise covers the sign-out button on small screens.
  devIndicators: false,
  outputFileTracingIncludes: {
    "/*": ["./data/registered-emails.txt", "./data/companies/**/*.json"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
