import type { Metadata } from "next";
import { cookies } from "next/headers";
import { internalAuthCookie, verifyInternalSession } from "@/lib/brht-internal-auth";
import HubClient, { type Project } from "./HubClient";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const metadata: Metadata = {
  title: "Project Hub",
  description: "The private BRHT project workspace.",
  robots: { index: false, follow: false, noarchive: true },
  alternates: { canonical: "https://www.brht.ai/hub" },
  openGraph: { title: "BRHT Project Hub", description: "A private workspace for BRHT projects." },
};

const projects: Project[] = [
  { title: "Fable Fury Intelligence", category: "Fable Fury", kind: "Dashboard", href: "/dashboards/fable-fury", description: "The studio's operating dashboard for sales, inventory, marketing and Kickstarter performance.", cover: "STUDIO / DATA", theme: "cyan", links: [{ label: "All dashboards", href: "/dashboards" }] },
  { title: "Fable Fury Brawl 3", category: "Fable Fury", kind: "Playtest", href: "/brawl3", description: "The third Brawl prototype: a cinematic arena, four distinct fighters and tactical card combat.", cover: "BRAWL / 03", theme: "gold", image: "/brawl3/assets/briarwood-battlefield-v2.webp", hero: "/brawl3/assets/hero-ninja.webp" },
  { title: "Fable Fury Brawl 2", category: "Fable Fury", kind: "Playtest", href: "/brawl2", description: "The expanded duel prototype with hero tokens, deck building, reactions and online play.", cover: "BRAWL / 02", theme: "purple", image: "/brawl2/assets/briarwood-battlefield-v2.webp", hero: "/brawl2/assets/hero-raven-madison.webp", links: [{ label: "Tutorial", href: "/brawl2/tutorial.html" }, { label: "Playtest kit", href: "/brawl2/playtest-kit.html" }, { label: "Hero identity guide", href: "/brawl2/identity-guide.html" }] },
  { title: "Fable Fury Brawl", category: "Fable Fury", kind: "Playtest", href: "/brawl", description: "The original browser-based two-player duelling game with private online rooms.", cover: "BRAWL / 01", theme: "red", image: "/brawl/assets/briarwood-battlefield-v2.webp", hero: "/brawl/assets/hero-lord-smasherton.webp" },
  { title: "Fable Fury Deckbuilder", category: "Fable Fury", kind: "Prototype", href: "/fablefury/deckbuilder/run", description: "A digital roguelike adventure built around heroes, encounters, loot and skill progression.", cover: "DUNGEON / RUN", theme: "purple", hero: "/brawl/assets/hero-alf-featherbottom.webp", links: [{ label: "Deckbuilder", href: "/fablefury/deckbuilder" }, { label: "Classic", href: "/fablefury/deckbuilder/run/classic" }, { label: "Play build", href: "/fablefury/deckbuilder/run/play" }, { label: "Multiplayer", href: "/fablefury/deckbuilder/run/multiplayer" }] },
  { title: "Fable Fury Original", category: "Fable Fury", kind: "Prototype", href: "/fablefury", description: "The original Fable Fury web game experiment.", cover: "FABLE / FURY", theme: "gold", hero: "/brawl/assets/hero-helga.webp" },
  { title: "BRHT Intelligence", category: "Business", kind: "Website", href: "/", description: "The main business intelligence, workflow automation and AI platform website.", cover: "BRHT / INTELLIGENCE", theme: "cyan" },
  { title: "BRHT CFO", category: "Business", kind: "Website", href: "/cfo", description: "Fractional CFO and finance advisory services website.", cover: "FINANCE / CFO", theme: "cyan" },
  { title: "BRHT Demo Workspace", category: "Business", kind: "Demo", href: "/demo/login", description: "A demonstration of a multi-company business intelligence workspace.", cover: "WORKSPACE / DEMO", theme: "cyan", links: [{ label: "Demo companies", href: "/demo/companies" }] },
  { title: "Cecilia's Products", category: "Business", kind: "Storefront", href: "/cecilia", description: "A branded skincare e-commerce concept with Shopify-backed shopping.", cover: "CECILIA / SKINCARE", theme: "rose", links: [{ label: "Collection", href: "/cecilia/shop" }] },
  { title: "Solar & Energy", category: "Business", kind: "Website", href: "/solar", description: "A business website for solar, batteries, backup and off-grid energy solutions.", cover: "SOLAR / ENERGY", theme: "gold" },
  { title: "Loan Practice", category: "Business", kind: "Tool", href: "/loan-practice", description: "An interactive amortisation and loan calculation learning tool.", cover: "LOAN / LAB", theme: "green" },
  { title: "Rugby World Cup 2027", category: "Sports & tools", kind: "Tool", href: "/RWC2027", description: "The group ticket planner for match allocations, seats and payments.", cover: "RWC / 2027", theme: "green" },
  { title: "Fantasy Basketball Lab", category: "Sports & tools", kind: "Tool", href: "/fantasy", description: "Fantasy basketball matchup forecasts, schedules, roster decisions and player analysis.", cover: "FANTASY / LAB", theme: "orange", links: [{ label: "Schedule outlook", href: "/fantasy/outlook" }, { label: "Draft lab", href: "/fantasy/draft" }, { label: "Live draft", href: "/fantasy/draft/live" }, { label: "Draft room", href: "/draft-room" }] },
  { title: "Babe, What Do You Know About?", category: "Media & games", kind: "Website", href: "/babe", description: "The podcast website, featuring episodes, listening links and the archive.", cover: "BABE / PODCAST", theme: "rose", image: "/babe/tayla.webp", links: [{ label: "Episode archive", href: "/babe/archive" }] },
  { title: "Outside the Feed", category: "Media & games", kind: "Platform", href: "/outside-the-feed", description: "An alternative way to discover content and explore topics outside algorithmic feeds.", cover: "OUTSIDE / THE FEED", theme: "purple", links: [{ label: "Search", href: "/outside-the-feed/search" }, { label: "Membership", href: "/outside-the-feed/membership" }] },
  { title: "Beat the Patriarchy", category: "Media & games", kind: "Game", href: "/beat-the-patriarchy", description: "The launch website for the browser game, with a shortcut to the playable Godot version.", cover: "BEAT / THE PATRIARCHY", theme: "red", image: "/beat-the-patriarchy/assets/social-card.png", links: [{ label: "Play game", href: "/beat" }] },
  { title: "SAM 20XX", category: "Media & games", kind: "Experiment", href: "/sam", description: "An experimental fictional AI campaign website and political satire concept.", cover: "SAM / 20XX", theme: "orange", image: "/sam/hero-rally.jpg" },
];

// Next config discovers top-level app pages and static HTML projects at build time.
// The curated catalogue controls labels, imagery, aliases and grouped sub-pages.
function getProjects(): Project[] {
  const known = new Set(projects.flatMap((project) => [project.href, ...(project.links ?? []).map((link) => link.href)]));
  const aliases = new Set(["/hub", "/unplugged", "/beat-the-patriarchy/index.html", "/brawl/index.html", "/brawl2/index.html", "/brawl3/index.html", "/demo", "/draft-room", "/dashboards", "/loan-practice.html"]);
  let routes: unknown = [];
  try { routes = JSON.parse(process.env.BRHT_HUB_DISCOVERED_ROUTES || "[]"); } catch { /* curated catalogue remains available */ }
  const discovered: Project[] = [];
  if (Array.isArray(routes)) {
    for (const href of routes) {
      if (typeof href !== "string" || !/^\/[a-zA-Z0-9_-]+(?:\/index\.html|\.html)?$/.test(href) || known.has(href) || aliases.has(href) || /(?:admin|auth|login|internal|secret|test|debug)/i.test(href)) continue;
      const name = href.slice(1).replace(/\/index\.html$|\.html$/g, "").replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      discovered.push({ title: name, category: "Other projects", kind: "Discovered", href, description: "Automatically discovered in the latest BRHT build.", cover: name.toUpperCase(), theme: "cyan" });
      known.add(href);
    }
  }
  return [...projects, ...discovered];
}

export default async function HubPage() {
  const cookieStore = await cookies();
  const session = verifyInternalSession(cookieStore.get(internalAuthCookie.name)?.value);
  // Do not serialize the project catalogue into an unauthenticated response.
  return <HubClient authenticated={Boolean(session)} projects={session ? getProjects() : []} />;
}
