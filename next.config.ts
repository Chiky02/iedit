import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  serverExternalPackages: ['exceljs', 'pdfkit', 'sharp'],
  outputFileTracingIncludes: {
    '/api/catalogo/pdf': ['./assets/fonts/**/*', './public/brand/logo.jpg', './public/catalog/**/*'],
  },
};

export default nextConfig;
