import withPWAInit from "@ducanh2912/next-pwa";

// PWA rule (§2.4): the service worker caches the app shell only — Supabase
// API responses are never cached (online-only v1, no offline data sync).
const withPWA = withPWAInit({
  dest: "public",
  register: true,
  cacheOnFrontEndNav: false,
  disable: process.env.NODE_ENV === "development",
  workboxOptions: {
    // skip-waiting is intentionally off: the app shows a "new version
    // available" prompt and reloads on user confirmation (§2.4 SW versioning).
    skipWaiting: false,
    runtimeCaching: [],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {};

export default withPWA(nextConfig);
