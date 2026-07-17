/**
 * Next.js configuration — Perfil de Cargo · BDP S.A.M.
 *
 * The profile images are provided by the client as arbitrary public URLs in the
 * Google Sheet, so we deliberately do NOT route them through the Next.js image
 * optimizer (which requires whitelisting each host and can fail for unreachable
 * or exotic hosts). Instead we render them with a progressive native <img>
 * (see `SmartImage`), which supports any format the browser understands
 * (jpg/png/webp/avif/gif/svg) and loads directly from the source for maximum
 * reliability. This keeps the app resilient to whatever links are pasted.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
