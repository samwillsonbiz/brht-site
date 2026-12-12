import type { NextConfig } from "next";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Build-time catalogue discovery; fail open to the curated catalogue only.
function discoverHubRoutes(): string {
  try {
    const root = process.cwd();
    const app = join(root, "app");
    const pub = join(root, "public");
    const pageFiles = ["page.tsx", "page.ts", "page.jsx", "page.js"];
    const safe = /^[a-zA-Z0-9_-]+$/;
    const appRoutes = readdirSync(app, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && safe.test(entry.name) && entry.name !== "api" && entry.name !== "hub" && pageFiles.some((file) => existsSync(join(app, entry.name, file))))
      .map((entry) => "/" + entry.name);
    const publicRoutes = readdirSync(pub, { withFileTypes: true })
      .flatMap((entry) => entry.isDirectory() && safe.test(entry.name) && existsSync(join(pub, entry.name, "index.html"))
        ? ["/" + entry.name + "/index.html"]
        : entry.isFile() && /^[a-zA-Z0-9_-]+\.html$/.test(entry.name) ? ["/" + entry.name] : []);
    return JSON.stringify([...new Set([...appRoutes, ...publicRoutes])].sort());
  } catch {
    return "[]";
  }
}

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      {
        source: "/beat",
        destination: "https://beat-the-patriarchy-game.vercel.app/",
        permanent: false,
      },
      {
        source: "/beat/:path*",
        destination: "https://beat-the-patriarchy-game.vercel.app/:path*",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/fighter", destination: "/fighter/fighter.html" },
      { source: "/fighter/", destination: "/fighter/fighter.html" },
      { source: "/brawl3", destination: "/brawl3/index.html" },
      { source: "/brawl3/", destination: "/brawl3/index.html" },
      { source: "/brawl2", destination: "/brawl2/index.html" },
      { source: "/brawl2/", destination: "/brawl2/index.html" },
      { source: "/brawl", destination: "/brawl/index.html" },
      { source: "/brawl/", destination: "/brawl/index.html" },
      {
        source: "/beat-the-patriarchy",
        destination: "/beat-the-patriarchy/index.html",
      },
    ];
  },
  env: {
    BRHT_HUB_DISCOVERED_ROUTES: discoverHubRoutes(),
    NEXT_PUBLIC_RWC2027_CSV_URL:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vS1fm_IjJEm5KoYqshtlWL4DC5bIZWupbaa-QeOIffbPAKFwXchPReA4789OGTWA0DWFAjj_AW0JQmI/pub?gid=1778478103&single=true&output=csv",
  },
};

export default nextConfig;
