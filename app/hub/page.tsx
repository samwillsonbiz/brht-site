import type { Metadata } from "next";
import HubClient, { type Project } from "./HubClient";

export const metadata: Metadata = {
  title: "Project Hub",
  description: "Explore the BRHT project workspace.",
  robots: { index: false, follow: false, noarchive: true },
  alternates: { canonical: "https://www.brht.ai/hub" },
  openGraph: { title: "BRHT Project Hub", description: "Explore BRHT projects, games and tools." },
};

const projects: Project[] = [
  { title: "Fable Fury Intelligence", category: "Fable Fury", kind: "Dashboard", href: "/dashboards/fable-fury", description: "The studio's operating dashboard for sales, inventory, marketing and Kickstarter performance.", cover: "STUDIO / DATA", theme: "cyan", links: [{ label: "All dashboards", href: "/dashboards" }] },
  { title: "Fable Fury Brawl 3", category: "Fable Fury", kind: "Playtest", href: "/brawl3", description: "The third Brawl prototype: a cinematic arena, four distinct fighters and tactical card combat.", cover: "BRAWL / 03", theme: "gold", image: "/brawl3/assets/briarwood-battlefield-v2.webp", hero: "/brawl3/assets/hero-ninja.webp" },
  { title: "BRHT Home Page", category: "Business", kind: "Website", href: "/", description: "The main business intelligence, workflow automation and AI platform website.", cover: "BRHT / HOME", theme: "cyan" },
  { title: "Loan Practice", category: "Business", kind: "Tool", href: "/loan-practice", description: "An interactive amortisation and loan calculation learning tool.", cover: "LOAN / LAB", theme: "green" },
  { title: "Outside the Feed", category: "Media & games", kind: "Platform", href: "/outside-the-feed", description: "An alternative way to discover content and explore topics outside algorithmic feeds.", cover: "OUTSIDE / THE FEED", theme: "purple", links: [{ label: "Search", href: "/outside-the-feed/search" }, { label: "Membership", href: "/outside-the-feed/membership" }] },
  { title: "SAM 20XX", category: "Media & games", kind: "Experiment", href: "/sam", description: "An experimental fictional AI campaign website and political satire concept.", cover: "SAM / 20XX", theme: "orange", image: "/sam/hero-rally.jpg" },
  { title: "Electronic Never Dies", category: "Media & games", kind: "Music", href: "/end", description: "Independent electronic music, AI-assisted production and the END collection.", cover: "ELECTRONIC / NEVER DIES", theme: "green", image: "/end/end-cover.svg" },
];

// Show only the seven explicitly selected projects. Do not auto-discover other routes.
export default function HubPage() {
  return <HubClient projects={projects} />;
}
