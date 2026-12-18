/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
/* The design page is plain files (a static export into out/): any host serves it as it is, with no server of its own
   and no Next.js runtime on the host (19 Dec 2026: Netlify's builds from the repository served "Page not found" where
   the runtime was not taken in). What changes with a deploy is worked out when it is built; what a customer's design
   needs is read by the page in the browser (6.15.2). No page is listed in a search engine: the robots tag of every page
   (layout.js) and the X-Robots-Tag header set in netlify.toml. */
const nextConfig = {
  output: 'export',
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default nextConfig;
