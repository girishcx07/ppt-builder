/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@workspace/ui", '@ppt-builder/editor', '@ppt-builder/types', '@ppt-builder/core'],
}

export default nextConfig
