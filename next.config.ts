import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  // The backend sitemap uses these paths; send them to the real routes.
  async redirects() {
    return [
      { source: "/hotel/:slug", destination: "/hotels/:slug", permanent: true },
      { source: "/blogs", destination: "/news", permanent: true },
      { source: "/blogs/:slug", destination: "/news/:slug", permanent: true },
      { source: "/offers/:slug", destination: "/offer-details/:slug", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/page/home", destination: "/", permanent: true },
      { source: "/page/:slug", destination: "/:slug", permanent: true },
      { source: "/service/:slug", destination: "/:slug", permanent: true },
      { source: "/offers", destination: "/", permanent: false },
      { source: "/services", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/sitemap.xml",
        destination: "https://admin.sumabd.com/api/sitemap.xml",
      },
      {
        source: "/robots.txt",
        destination: "https://admin.sumabd.com/api/robots.txt",
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.kiwi.com",
      },
      {
        protocol: "https",
        hostname: "admin.sumabd.com",
      },
      {
        protocol: "https",
        hostname: "suma.webkarigor.com",
      },
      {
        protocol: "https",
        hostname: "**.digitaloceanspaces.com",
      },
    ],
  },
};

export default nextConfig;
