import { createRequire } from 'node:module';
import path from 'node:path';
import type { NextConfig } from 'next';

const require = createRequire(import.meta.url);

const nextConfig: NextConfig = {
  transpilePackages: ['@agency/design-tokens', '@agency/types'],
  outputFileTracingRoot: path.join(__dirname, '../../'),
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      react: path.dirname(require.resolve('react/package.json')),
      'react-dom': path.dirname(require.resolve('react-dom/package.json')),
    };
    return config;
  },
};

export default nextConfig;
