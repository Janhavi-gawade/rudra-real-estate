import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'assets.mixkit.co',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/about',
        destination: '/#about-broker',
        permanent: false,
      },
      {
        source: '/properties',
        destination: '/#under-construction-portfolio',
        permanent: false,
      },
      {
        source: '/compare',
        destination: '/',
        permanent: false,
      },
      {
        source: '/favourites',
        destination: '/',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
