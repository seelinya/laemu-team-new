/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Externe Demo-Bilder (Unsplash) sowie eigene Uploads erlauben.
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '**' },
    ],
  },
  // Datei-Uploads via Server Actions / Route Handler bis 50 MB.
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb',
    },
  },
  // Lint blockiert den Produktions-Build nicht; `npm run lint` bleibt verfügbar.
  eslint: {
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig
