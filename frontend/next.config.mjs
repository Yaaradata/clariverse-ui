import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// The repository root (the app lives in frontend/; the data it reads at build time is in ../data). Vercel traces
// files from the repository root, so Turbopack's root must be the same folder: when the two differ, Next warns and
// Turbopack's next/font/google loader fails ("next/font/google queries have exactly one entry").
const repoRoot = path.resolve(__dirname, '..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: repoRoot,
  // The pages read only the aggregated JSON under data/out and data/seed. The record-level files (*.jsonl) and the
  // pipeline work folders are inputs to scripts/, never read at runtime: keep them out of every function, which would
  // otherwise pass Vercel's 250 MB limit (the loaders read data/ by computed paths, so tracing takes the whole folder).
  outputFileTracingExcludes: {
    '*': ['../data/**/*.jsonl', '../data/out/*/work/**', '../data/raw/**'],
  },
  turbopack: {
    root: repoRoot,
  },
  async redirects() {
    return [
      { source: '/industry-dashboard', destination: '/role-based', permanent: true },
      { source: '/industry-dashboard/:path*', destination: '/role-based/:path*', permanent: true },
      { source: '/role_based', destination: '/role-based', permanent: false },
      { source: '/role_based/:path*', destination: '/role-based/:path*', permanent: false },
      // LisN HDFC demo: /hdfc-v3 was the working name; versions now live at /hdfc-pulse/v1 and /hdfc-pulse/v2.
      { source: '/hdfc-v3', destination: '/hdfc-pulse/v2/mds-office', permanent: false },
      { source: '/hdfc-v3/:path*', destination: '/hdfc-pulse/v2/:path*', permanent: false },
      // IndusInd customer pulse: first built at /indusind-v1, now a role under /role-based/indusind_bank.
      { source: '/indusind-v1', destination: '/role-based/indusind_bank/customer-pulse', permanent: false },
      { source: '/indusind-v1/:path*', destination: '/role-based/indusind_bank/customer-pulse/:path*', permanent: false },
      // IndusInd roles redirect on the server, so no IndusInd URL serves the shared role page and its other demos.
      // The earlier Head of Cards demo (head_cards) is listed again and served as it was (not redirected).
      { source: '/role-based/indusind_bank/indusind_head_cards', destination: '/role-based/indusind_bank/customer-pulse/cards?r=cards', permanent: false },
      { source: '/role-based/indusind_bank/indusind_ceo_office', destination: '/role-based/indusind_bank/customer-pulse', permanent: false },
      { source: '/role-based/indusind_bank/indusind_mds_office_v2', destination: '/role-based/indusind_bank/pulse-v4/mds-office', permanent: false },
      { source: '/role-based/indusind_bank/indusind_head_cx', destination: '/role-based/indusind_bank/customer-pulse?v=cx', permanent: false },
      // Any other single segment under the IndusInd role page goes back to it (the earlier cards demo and pulse V2 excepted).
      { source: '/role-based/indusind_bank/:slug((?!customer-pulse|pulse-v2|pulse-v3|pulse-v4|head_cards$)[^/]+)', destination: '/role-based/indusind_bank', permanent: false },
    ];
  },
  // IndusInd and NatWest demos: never indexed, on top of Deployment Protection and the page-level robots meta.
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }];
    return [
      { source: '/role-based/indusind_bank', headers: noindex },
      { source: '/role-based/indusind_bank/:path*', headers: noindex },
      // NatWest Group demo (docs/natwest/brief.md Step 1.1): same protection.
      { source: '/natwest-pulse', headers: noindex },
      { source: '/natwest-pulse/:path*', headers: noindex },
      // Swedbank pulse (SW-D01): never indexed, like NatWest.
      { source: '/swedbank-pulse', headers: noindex },
      { source: '/swedbank-pulse/:path*', headers: noindex },
      { source: '/csk-pulse', headers: noindex },
      { source: '/csk-pulse/:path*', headers: noindex },
      { source: '/role-based/natwest_bank', headers: noindex },
      { source: '/role-based/natwest_bank/:path*', headers: noindex },
      // v3 Group Executive brief (docs/spec 00_NOTE "Vercel"): neutral path, never indexed.
      { source: '/signal-brief', headers: noindex },
      { source: '/signal-brief/:path*', headers: noindex },
    ];
  },
  experimental: {
    optimizeCss: false,
  },
};

export default nextConfig;
