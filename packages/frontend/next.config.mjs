/** @type {import('next').NextConfig} */
const nextConfig = {
  // reactStrictMode: false,
  experimental: {
    // the docker image copies .next and never reuses this cache
    turbopackFileSystemCacheForBuild: false,
    agentUpgrade: false,
  },
  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    // !! WARN !!
    // ignoreBuildErrors: true,
  },
  devIndicators: false, // turn off the next logo
  agentRules: false, // with agentUpgrade, stops next dev from writing an AGENTS.md
  // transpilePackages: ["common"], // attemptingtospeedbuildtimes
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
