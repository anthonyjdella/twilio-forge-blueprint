/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable ESLint during builds (for faster deployment)
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Disable TypeScript build errors in production
  typescript: {
    ignoreBuildErrors: true, // Allow build despite TypeScript errors
  },
  
  // Image optimization settings
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'forge-assets-5378.twil.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.github.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https', 
        hostname: 'raw.githubusercontent.com',
        port: '',
        pathname: '/**',
      }
    ],
  },
  
  // Webpack configuration for better performance
  webpack: (config, { isServer }) => {
    // Optimize for production
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    
    return config;
  },
  
  // Enable experimental features for better performance
  experimental: {
    // serverComponentsExternalPackages: ['twilio'],
    optimizePackageImports: ['@monaco-editor/react', 'lucide-react'],
  },
  
  // Headers for security and CORS
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;