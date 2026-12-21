/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/Porter_Iverson_Resume_2025.pdf', destination: '/resume/download', permanent: true }];
  },
  outputFileTracingIncludes: {
    '/api/mcp': ['./content/blog/**/*.md'],
    '/blog/*': ['./content/blog/**/*.md'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vxxoyghhxvuwltfkegva.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/portfolio-photos/**',
      },
    ],
  },
};

export default nextConfig;
