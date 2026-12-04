import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg", "@react-pdf/renderer", "exceljs"],
};

export default nextConfig;
