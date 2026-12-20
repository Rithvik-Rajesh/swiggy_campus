import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  // Swiggy's CDN resizes photos itself, so the loader asks it for the right width.
  images: { loader: 'custom', loaderFile: './src/lib/image-loader.ts' },
};

export default config;
