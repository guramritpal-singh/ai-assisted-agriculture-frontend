/** @type {import('next').NextConfig} */

// /api/* is passed on to the Spring Boot backend by proxy.ts, which also adds the backend's API key.

const nextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
  // proxy.ts reads request bodies up to this size; the admin page uploads PDFs of up to 60 MB (the backend's limit).
  experimental: { proxyClientMaxBodySize: '61mb' },
  // The crop guide moved to the home page; old links to /guide still land on it.
  async redirects() {
    return [{ source: '/guide', destination: '/', permanent: false }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'same-origin' },
      ],
    }, {
      // The push service worker: browsers must always fetch the current one.
      source: '/sw.js',
      headers: [
        { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
      ],
    }];
  },
};

export default nextConfig;
