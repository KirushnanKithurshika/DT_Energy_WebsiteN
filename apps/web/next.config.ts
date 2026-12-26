import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds plain files, so the site can go on any host.
  output: "export",
  // The files in public/images are already resized and compressed.
  images: { unoptimized: true },
  transpilePackages: ["@dt-energy/shared"],
  // The PDF of a bill needs the address of each font file.
  turbopack: { rules: { "*.woff": { type: "asset" } } },
  // The site has two top layouts, so there is no single one that a missing page could use.
  experimental: { globalNotFound: true },
};

export default nextConfig;
