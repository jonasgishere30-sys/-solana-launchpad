import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Dev convenience: allow LAN access to next dev without cross-origin warnings.
  // (Only relevant for `next dev`, not production.)
  allowedDevOrigins: ['http://192.168.1.161:3005', 'http://localhost:3005'],
};

export default nextConfig;
