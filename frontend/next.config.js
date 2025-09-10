/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  pageExtensions: ['ts', 'tsx', 'js', 'jsx'],
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  },
  // Disable experimental features that might cause tracing issues
  experimental: {
    instrumentationHook: false,
  },
  
  // Production configuration for public access
  poweredByHeader: false,
  
  // Disable static optimization for pages with router
  trailingSlash: false,
  
  // Security headers for production
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
  
  // Custom URL obfuscation for security
  async rewrites() {
    return [
      // Secure URLs yang akan digunakan untuk navigasi
      {
        source: '/auth-portal',
        destination: '/login',
      },
      {
        source: '/registration-portal',
        destination: '/register',
      },
      {
        source: '/cyber-training',
        destination: '/courses',
      },
      {
        source: '/digital-resources',
        destination: '/ebooks',
      },
      {
        source: '/user-settings',
        destination: '/simple-profile',
      },
      {
        source: '/control-panel',
        destination: '/admin',
      },
      {
        source: '/system-dashboard',
        destination: '/admin/dashboard',
      },
      {
        source: '/course-management',
        destination: '/admin/courses',
      },
      {
        source: '/user-management',
        destination: '/admin/users',
      },
      {
        source: '/quiz-management',
        destination: '/admin/quiz',
      },
      {
        source: '/resource-management',
        destination: '/admin/ebooks',
      },
      {
        source: '/analytics-dashboard',
        destination: '/admin/reports',
      },
      {
        source: '/system-config',
        destination: '/admin/settings',
      }
    ]
  }
}

module.exports = nextConfig
