import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["jspdf", "@prisma/client", "prisma"],
};

export default nextConfig;
