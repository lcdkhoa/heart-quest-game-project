import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  devIndicators: false,
  async headers() {
    // Static files in public/ ship with `max-age=0, must-revalidate` by default, so every revisit
    // pays a 304 round trip per image. Next applies headers() to public/ files on `next start` too
    // (no vercel.json). Trade-off: a file replaced under the same name may show the old one for up
    // to a day per browser.
    const artCache = "public, max-age=86400, stale-while-revalidate=604800";
    return [
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: artCache }] },
      { source: "/media/:path*", headers: [{ key: "Cache-Control", value: artCache }] },
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
