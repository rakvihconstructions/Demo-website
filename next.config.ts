import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The HRMS was renamed to the ERP; old /hrms links keep working.
  async redirects() {
    return [{ source: '/hrms', destination: '/erp', permanent: false }];
  },
};

export default nextConfig;
