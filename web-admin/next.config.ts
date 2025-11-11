import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // https://i.ibb.co/jvTZR97y/image-removebg-preview.png
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.ibb.co",
        pathname: "/**/**",
      },
    ],
  },
};

export default nextConfig;
