/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Images are already optimized & served via Cloudinary CDN (f_auto, q_auto).
    // Disabling Vercel Image Optimization proxy saves 100% of Vercel Image Transformations & Fast Origin Transfer.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
