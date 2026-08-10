import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel provides its own Next.js output adapter. Next 16.3 currently
  // fails in that adapter when standalone output is enabled.
  output: process.env.VERCEL ? undefined : "standalone",
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    localPatterns: [
      { pathname: "/coachconnect-mark.svg", search: "" },
      { pathname: "/coaches/**", search: "" },
      { pathname: "/sports/**", search: "" },
      { pathname: "/api/profile-photos/**", search: "" },
    ],
  },
};

export default nextConfig;
