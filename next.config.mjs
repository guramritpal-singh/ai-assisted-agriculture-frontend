/** @type {import('next').NextConfig} */

// The browser talks only to this app; /api/* is passed on to the Spring Boot backend, so it needs no CORS setup.
const backend = process.env.BACKEND_URL ?? 'http://localhost:8100';

const nextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
  // The crop guide moved to the home page; old links to /guide still land on it.
  async redirects() {
    return [{ source: '/guide', destination: '/', permanent: false }];
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'same-origin' },
      ],
    }];
  },
};

export default nextConfig;
