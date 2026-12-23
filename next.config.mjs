import site from './site.config.json' with { type: 'json' };
import retired from './src/lib/retired.json' with { type: 'json' };

const REAL_HOST = site.host.replace(/\./g, '\\.');

// Watched, not enforced yet: the browser console shows what this would block.
// Enforce it (rename the header) once the live site has run clean for a while.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.sanity.io https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
  'frame-src https://cal.com https://www.googletagmanager.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The guides are read when somebody asks for one, so they have to travel along.
  outputFileTracingIncludes: { '/api/lead': ['./guides/*.pdf'] },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
  async redirects() {
    return [
      // Articles replaced by a newer one: old address on the left in retired.json.
      ...Object.entries(retired).map(([from, to]) => ({ source: `/blog/${from}`, destination: `/blog/${to}`, permanent: true })),
      // Older addresses of articles that Google still knows (Search Console, 2026-12-22).
      { source: '/blog/amsterdam-s-crime-rate-what-you-need-to-know-in-2024', destination: '/blog/amsterdam-s-crime-rate-what-you-need-to-know', permanent: true },
      { source: '/blog/why-is-sin-city-called', destination: '/blog/why-is-amsterdam-called-sin-city', permanent: true },
      { source: '/expat-housing', destination: '/renting', permanent: true },
      { source: '/privacy', destination: '/legal/privacy-policy', permanent: true },
      { source: '/cookies', destination: '/legal/cookie-policy', permanent: true },
      { source: '/management', destination: '/letting#management', permanent: false },
      { source: '/corporate', destination: '/b2b', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
      // The Studio brings its own scripts and may be opened inside sanity.io.
      {
        source: '/((?!studio).*)',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'Content-Security-Policy-Report-Only', value: CSP },
        ],
      },
      { source: '/studio/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
      // Only the real domain may be indexed. Every other address, test links and
      // *.vercel.app included, says noindex, so there is nothing to switch.
      { source: '/:path*', missing: [{ type: 'host', value: REAL_HOST }], headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};

export default nextConfig;
