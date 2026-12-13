import type { NextConfig } from "next"

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  images: { unoptimized: true },
}
export default config
