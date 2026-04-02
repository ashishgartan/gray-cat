/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    proxyTimeout: 120_000, // 2 minutes for slow agentic loops
  }
};

export default nextConfig;
