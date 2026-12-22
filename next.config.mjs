/** @type {import('next').NextConfig} */

// Chapter pages of the old Framer blog that have no page of their own here.
const OLD_CHAPTERS = 'eat-and-drinks|finance|immigration|life-and-culture|need-to-know|neighborhoods|see-and-do|work';

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
  async redirects() {
    return [
      { source: `/blog/:chapter(${OLD_CHAPTERS})`, destination: '/blog', permanent: true },
      // Not migrated to Sanity yet: temporary, so the address keeps its value.
      { source: '/blog/ikea-alternatives-netherlands', destination: '/blog', permanent: false },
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
        ],
      },
      // Google only gets the real domain; test links stay out of search.
      { source: '/:path*', has: [{ type: 'host', value: '.*\\.vercel\\.app' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};

export default nextConfig;
