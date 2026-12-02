import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "standalone" makes `next build` produce a small self-contained server
  // in .next/standalone, which keeps the Docker image small.
  output: "standalone",
  poweredByHeader: false,
  async redirects() {
    // Old static-site URLs that people may still have bookmarked.
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/under-construction.html", destination: "/under-construction", permanent: true },
      { source: "/404.html", destination: "/404", permanent: true },
    ];
  },
};

export default nextConfig;
