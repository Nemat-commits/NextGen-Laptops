import type { NextConfig } from 'next';
const config: NextConfig = {
  // Three optimized 1 MB photos plus multipart overhead stay below the hosting request limit.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  images: { remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co' }, { protocol: 'https', hostname: 'i.dell.com' }] }
};
export default config;
