/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pin the project root to this app so Next doesn't infer the monorepo
  // parent (two lockfiles) as the workspace root on Windows.
  outputFileTracingRoot: __dirname,
  // Next 16 blocks cross-origin access to dev resources (HMR websocket) by
  // default. Allow the loopback host so the dev client can connect and the
  // app hydrates when the site is opened via http://127.0.0.1:5173.
  allowedDevOrigins: ["127.0.0.1"],
};

module.exports = nextConfig;
