"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { ArrowUpRight, AudioLines, Search, Layers3, Trophy, Headphones, Sun, Ticket, Play, ShoppingBag, Database, Users, Copy, Check, X } from "lucide-react";
import styles from "./HubClient.module.css";

export type Project = {
  title: string;
  category: string;
  kind: string;
  href: string;
  description: string;
  cover: string;
  theme: string;
  image?: string;
  hero?: string;
  links?: { label: string; href: string }[];
};

const tones: Record<string, { background: string; ink: string; line: string }> = {
  cyan: { background: "linear-gradient(145deg,#f0f8fd,#dcecf8)", ink: "#24629a", line: "#aacde7" },
  purple: { background: "linear-gradient(145deg,#f5f1fb,#e9e2f5)", ink: "#7154a5", line: "#cbbbe8" },
  gold: { background: "linear-gradient(145deg,#fbf7ec,#f1e7ca)", ink: "#92631a", line: "#dfcb9b" },
  green: { background: "linear-gradient(145deg,#edf7f2,#dceee4)", ink: "#317458", line: "#abcfbc" },
  rose: { background: "linear-gradient(145deg,#fdf4f6,#f4e3e8)", ink: "#9a526d", line: "#e7bdca" },
  red: { background: "linear-gradient(145deg,#fdf2ed,#f3ded4)", ink: "#ad563d", line: "#e7baa8" },
  orange: { background: "linear-gradient(145deg,#fcf4ec,#f6e4d2)", ink: "#ac612b", line: "#e6bf9a" },
};
const order = ["Fable Fury", "Business", "Sports & tools", "Media & games", "Other projects"];
const descriptions: Record<string, string> = {
  "Fable Fury": "A world of games, prototypes and studio intelligence.",
  Business: "Connected systems, storefronts and new ventures.",
  "Sports & tools": "Purpose-built experiences for leagues, tickets and planning.",
  "Media & games": "Creative experiments, content and entertainment.",
  "Other projects": "New projects discovered in the current site build.",
};

function Brand() {
  return <a href="/" aria-label="BRHT homepage" className={styles.brand}>
    <AudioLines size={25} strokeWidth={1.8} aria-hidden="true" />
    <span>brht<span className={styles.brandDot}>.</span></span>
    <span className={styles.brandLabel}>Project Hub</span>
  </a>;
}

function DashboardArt() {
  return <div className={styles.dashboardArt} aria-hidden="true">
    <div className={styles.windowChrome}><i /><i /><i /><span>BRHT Intelligence</span></div>
    <div className={styles.windowBody}>
      <div className={styles.windowSidebar}><b /><b /><b /><b /></div>
      <div className={styles.windowContent}>
        <div className={styles.mockTiles}>{[0,1,2].map((n) => <div key={n}><i/><b/><span/></div>)}</div>
        <div className={styles.mockChart}>
          <div className={styles.chartLabel}><i/><span/></div>
          <svg viewBox="0 0 240 84" preserveAspectRatio="none">
            <defs><linearGradient id="hub-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#0071e3" stopOpacity=".18"/><stop offset="1" stopColor="#0071e3" stopOpacity="0"/></linearGradient></defs>
            {[18,40,62].map((y) => <path key={y} d={"M0 "+y+" H240"} stroke="#e5eaf2" strokeWidth="1" />)}
            <path d="M0 65 C20 64 26 49 44 52 S67 62 82 43 S106 48 123 31 S150 46 166 26 S191 39 207 16 S227 21 240 5 V84 H0 Z" fill="url(#hub-chart-fill)" />
            <path d="M0 65 C20 64 26 49 44 52 S67 62 82 43 S106 48 123 31 S150 46 166 26 S191 39 207 16 S227 21 240 5" fill="none" stroke="#0071e3" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  </div>;
}

function ProjectArt({ project, featured = false }: { project: Project; featured?: boolean }) {
  const tone = tones[project.theme] ?? tones.cyan;
  const ArtIcon = project.title.includes("Rugby") ? Ticket : project.title.includes("Fantasy") ? Trophy : project.title.includes("Cecilia") ? ShoppingBag : project.title.includes("Solar") ? Sun : project.kind === "Dashboard" ? Database : project.title.includes("Babe") ? Headphones : project.category === "Fable Fury" ? Play : project.kind === "Demo" ? Users : project.href === "/" ? AudioLines : Layers3;
  const hasArtwork = Boolean(project.image || project.hero);
  const isDashboard = project.kind === "Dashboard" && featured;
  const isScene = Boolean(project.image && project.hero);
  const artStyle = { "--art-background": tone.background, "--art-ink": tone.ink, "--art-line": tone.line } as CSSProperties;
  return <div aria-hidden="true" className={[styles.art, featured ? styles.featureArt : "", isScene ? styles.sceneArt : "", hasArtwork ? styles.hasArtwork : ""].join(" ")} style={artStyle}>
    {project.image && <div className={styles.artImage} style={{ backgroundImage: 'url("' + project.image + '")' }} />}
    {project.hero && <div className={styles.heroArt} style={{ backgroundImage: 'url("' + project.hero + '")' }} />}
    {isDashboard ? <DashboardArt /> : !hasArtwork && <div className={styles.iconArtwork}>
      <div className={styles.orbitOne}/><div className={styles.orbitTwo}/>
      <div className={styles.iconTile}><ArtIcon size={featured ? 64 : 54} strokeWidth={1.35}/></div>
    </div>}
    {isScene && <div className={styles.sceneShade}/>}
    {isScene && <span className={styles.artWordmark}>FABLE FURY<span>BRAWL{project.href === "/brawl3" ? " 3" : project.href === "/brawl2" ? " 2" : ""}</span></span>}
    {!hasArtwork && !isDashboard && <span className={styles.artCaption}>{project.cover.replace(" / ", " · ")}</span>}
  </div>;
}

function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  return <article className={[styles.card, featured ? styles.featureCard : ""].join(" ")}>
    <a className={styles.artLink} href={project.href} target="_blank" rel="noopener noreferrer" aria-label={"Open " + project.title}>
      <ProjectArt project={project} featured={featured} />
      <span className={styles.cornerArrow} aria-hidden="true"><ArrowUpRight size={17} strokeWidth={1.8}/></span>
    </a>
    <div className={styles.cardBody}>
      <div className={styles.eyebrow}>{project.kind}</div>
      <h3><a href={project.href} target="_blank" rel="noopener noreferrer">{project.title}</a></h3>
      <p>{project.description}</p>
      <div className={styles.cardActions}>
        <a className={styles.launch} href={project.href} target="_blank" rel="noopener noreferrer">Open project <ArrowUpRight size={13} aria-hidden="true"/></a>
      </div>
      {!featured && Boolean(project.links?.length) && <div className={styles.subLinks} aria-label={"More " + project.title + " links"}>
        {project.links?.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={12} aria-hidden="true"/></a>)}
      </div>}
    </div>
  </article>;
}

export default function HubClient({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState(false);
  const categories = order.filter((name) => projects.some((project) => project.category === name));
  const featured = ["/dashboards/fable-fury", "/brawl3"].map((href) => projects.find((project) => project.href === href)).filter((project): project is Project => Boolean(project));
  const browsingAll = category === "All" && !query.trim();
  const launchCount = projects.reduce((count, project) => count + 1 + (project.links?.length ?? 0), 0);
  const visible = useMemo(() => projects.filter((project) => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const haystack = [project.title, project.category, project.kind, project.description, project.href, ...(project.links ?? []).map((link) => link.label + " " + link.href)].join(" ").toLowerCase();
    return (category === "All" || project.category === category) && terms.every((term) => haystack.includes(term));
  }), [projects, query, category]);

  async function share() {
    setShareError(false);
    try { await navigator.clipboard.writeText("https://www.brht.ai/hub"); setCopied(true); }
    catch { setCopied(false); setShareError(true); }
  }
  function clearFilters() { setQuery(""); setCategory("All"); }

  return <main className={styles.page}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Brand />
        <button type="button" onClick={share} className={styles.shareButton} aria-live="polite">
          {copied ? <Check size={15} aria-hidden="true"/> : <Copy size={15} aria-hidden="true"/>}
          {copied ? "Copied" : "Share hub"}
        </button>
      </div>
      {shareError && <p className={styles.shareFallback} role="status">Share this link: <a href="https://www.brht.ai/hub">www.brht.ai/hub</a></p>}
    </header>

    <section className={styles.hero}>
      <div className={styles.heroInner}>
        <p className={styles.heroKicker}>The BRHT collection</p>
        <h1>Everything we build.<br/><span>In one place.</span></h1>
        <p className={styles.heroDescription}>From business intelligence to games and everything in between. Explore the projects, ideas and tools we are bringing to life.</p>
        <dl className={styles.stats}>
          <div><dd>{projects.length}</dd><dt>Projects</dt></div>
          <div><dd>{categories.length}</dd><dt>Categories</dt></div>
          <div><dd>{launchCount}</dd><dt>Launch links</dt></div>
        </dl>
      </div>
    </section>

    <div className={styles.filterBar}>
      <div className={styles.filterInner}>
        <label className={styles.search}>
          <Search size={19} strokeWidth={1.8} aria-hidden="true"/>
          <input aria-label="Search projects" placeholder="Find a project" value={query} onChange={(event) => setQuery(event.target.value)}/>
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} aria-hidden="true"/></button>}
        </label>
        <nav className={styles.categories} aria-label="Project categories">
          {["All", ...categories].map((name) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)} className={category === name ? styles.activeCategory : ""}>{name === "All" ? "All projects" : name}</button>)}
        </nav>
        <span className={styles.resultCount} aria-live="polite">{visible.length} {visible.length === 1 ? "project" : "projects"}</span>
      </div>
    </div>

    <div className={styles.catalogue}>
      <div className={styles.content}>
        {browsingAll && featured.length > 0 && <section className={styles.section} aria-label="Featured projects">
          <div className={styles.sectionHeader}><div><p className={styles.sectionKicker}>In the spotlight</p><h2>Featured projects.</h2></div><p>Two good places to start.</p></div>
          <div className={styles.featureGrid}>{featured.map((project) => <ProjectCard key={project.href} project={project} featured />)}</div>
        </section>}
        {categories.map((name) => {
          const items = visible.filter((project) => project.category === name);
          return items.length > 0 ? <section key={name} className={styles.section} aria-label={name}>
            <div className={styles.sectionHeader}><div><h2>{name}<span className={styles.sectionCount}>{String(items.length).padStart(2,"0")}</span></h2><p>{descriptions[name]}</p></div></div>
            <div className={styles.grid}>{items.map((project) => <ProjectCard key={project.href} project={project} />)}</div>
          </section> : null;
        })}
        {visible.length === 0 && <section className={styles.empty}><Search size={36} strokeWidth={1.5} aria-hidden="true"/><h2>No matching projects.</h2><p>Try another search or category.</p><button type="button" className={styles.launch} onClick={clearFilters}>Clear filters</button></section>}
      </div>
    </div>
    <footer className={styles.footer}>
      <div className={styles.footerInner}><Brand/><span>Independent ideas. Connected by BRHT.</span><button type="button" onClick={share}>{copied ? "Link copied" : "Copy hub link"} <ArrowUpRight size={13} aria-hidden="true"/></button></div>
    </footer>
  </main>;
}
