"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, AudioLines, Search, Layers3, Eye, Trophy, Headphones, Sun, Ticket, Play, ShoppingBag, Database, Users } from "lucide-react";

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
  cyan: { background: "linear-gradient(135deg,#112c40,#174c64)", ink: "#87edff", line: "#6ae4ff" },
  purple: { background: "linear-gradient(135deg,#251b45,#523a78)", ink: "#e1c6ff", line: "#c8a0ff" },
  gold: { background: "linear-gradient(135deg,#34261c,#72502b)", ink: "#ffe6a5", line: "#f9c66c" },
  green: { background: "linear-gradient(135deg,#143b34,#206747)", ink: "#b2ffd5", line: "#80e3ab" },
  rose: { background: "linear-gradient(135deg,#4b263a,#945b76)", ink: "#ffdfed", line: "#f4b8d2" },
  red: { background: "linear-gradient(135deg,#492432,#863b45)", ink: "#ffcfb9", line: "#fa9877" },
  orange: { background: "linear-gradient(135deg,#3b2923,#874d30)", ink: "#ffd9ae", line: "#f6b473" },
};
const order = ["Fable Fury", "Business", "Sports & tools", "Media & games", "Other projects"];
const descriptions: Record<string, string> = {
  "Fable Fury": "Studio intelligence and playable game prototypes.",
  Business: "Connected systems, storefronts and venture concepts.",
  "Sports & tools": "Purpose-built tools for leagues, tickets and planning.",
  "Media & games": "Creative experiments, content and entertainment.",
  "Other projects": "New projects detected in the current site build.",
};

function Brand() {
  return <a href="/" aria-label="BRHT homepage" className="inline-flex items-center gap-2.5 text-white">
    <AudioLines size={29} strokeWidth={1.6} className="text-[#6ae4ff]" aria-hidden="true" />
    <span className="text-4xl leading-none font-bold tracking-[-0.075em]">brht<span className="text-[#6ae4ff]">.</span></span>
    <span className="hidden sm:block border-l border-white/20 pl-3 ml-2 text-[10px] tracking-[0.2em] text-slate-300">PROJECTS</span>
  </a>;
}

function ProjectCard({ project }: { project: Project }) {
  const tone = tones[project.theme] ?? tones.cyan;
  const ArtIcon = project.title.includes("Rugby") ? Ticket : project.title.includes("Fantasy") ? Trophy : project.title.includes("Cecilia") ? ShoppingBag : project.title.includes("Solar") ? Sun : project.kind === "Dashboard" ? Database : project.title.includes("Babe") ? Headphones : project.category === "Fable Fury" ? Play : project.kind === "Demo" ? Users : Layers3;
  return <article className="group min-w-0 overflow-hidden rounded-[22px] border border-white/10 bg-[#1d293a] shadow-sm transition-colors hover:border-[#6ae4ff]/50">
    <a href={project.href} target="_blank" rel="noopener noreferrer" aria-label={"Open " + project.title} className="relative isolate flex min-h-[142px] overflow-hidden p-5 items-end rounded-t-[21px]" style={{ background: tone.background }}>
      {project.image && <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-55" style={{ backgroundImage: 'url("' + project.image + '")' }} />}
      {project.hero && <div aria-hidden="true" className="absolute right-[-6px] bottom-0 h-full w-[55%] bg-contain bg-no-repeat bg-right-bottom opacity-90 transition-transform group-hover:scale-105 motion-reduce:transform-none" style={{ backgroundImage: 'url("' + project.hero + '")' }} />}
      {!project.image && !project.hero && <>
        <div aria-hidden="true" className="absolute -right-10 -top-16 size-52 rounded-full border-[1px]" style={{borderColor: tone.line + "42"}} />
        <div aria-hidden="true" className="absolute -right-2 -top-10 size-44 rounded-full border-[1px]" style={{borderColor: tone.line + "30"}} />
        <ArtIcon aria-hidden="true" size={78} strokeWidth={0.9} className="absolute right-5 top-6 opacity-75" style={{color: tone.ink}} />
      </>}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
      <span className="absolute top-4 left-5 text-[10px] font-semibold tracking-[0.14em] uppercase" style={{color: tone.ink}}>{project.kind}</span>
      <span className="relative max-w-[74%] text-[20px] font-extrabold leading-[1.04] tracking-[-0.04em] uppercase text-white">{project.cover}</span>
      <span className="absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full border border-white/35 bg-[#101a29]/60 backdrop-blur-sm"><ArrowUpRight size={18} aria-hidden="true" /></span>
    </a>
    <div className="p-5 flex flex-col gap-3">
      <a href={project.href} target="_blank" rel="noopener noreferrer" className="text-[17px] leading-tight font-bold tracking-tight text-white hover:text-[#6ae4ff]">{project.title}</a>
      <p className="text-[13px] leading-relaxed text-slate-300 min-h-[40px]">{project.description}</p>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <a href={project.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#6ae4ff] px-3.5 py-2 text-xs font-bold text-[#122332] hover:bg-white">Open project <ArrowUpRight size={13} aria-hidden="true" /></a>
        {project.links?.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-2 text-[11px] font-medium text-slate-200 hover:border-[#6ae4ff] hover:text-[#6ae4ff]">{link.label} <ArrowUpRight size={11} aria-hidden="true" /></a>)}
      </div>
    </div>
  </article>;
}

export default function HubClient({ authenticated, projects }: { authenticated: boolean; projects: Project[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const categories = order.filter((name) => projects.some((project) => project.category === name));
  const visible = useMemo(() => projects.filter((project) => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const haystack = [project.title, project.category, project.kind, project.description, project.href, ...(project.links ?? []).map((link) => link.label + " " + link.href)].join(" ").toLowerCase();
    return (category === "All" || project.category === category) && terms.every((term) => haystack.includes(term));
  }), [projects, query, category]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/brht/internal-auth", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      if (!response.ok) { setError(response.status === 503 ? "Team access is not configured. Contact your BRHT administrator." : "Sign-in failed. Please check your BRHT credentials."); return; }
      setPassword("");
      router.refresh();
    } catch { setError("Could not connect. Please try again."); }
    finally { setBusy(false); }
  }

  async function logout() {
    try {
      const response = await fetch("/api/brht/internal-auth", { method: "DELETE", credentials: "same-origin" });
      if (response.ok) { setQuery(""); setCategory("All"); setUsername(""); router.refresh(); }
    } catch { /* existing session is not falsely marked signed out */ }
  }

  async function share() {
    try { await navigator.clipboard.writeText("https://www.brht.ai/hub"); setCopied(true); }
    catch { setCopied(false); }
  }

  return <main className="min-h-screen bg-[#17202e] text-white antialiased selection:bg-[#6ae4ff] selection:text-[#17202e]" style={{fontFamily: "var(--font-geist-sans), Arial, sans-serif"}}>
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
      <header className="flex flex-wrap items-center justify-between gap-4 py-7 border-b border-white/10">
        <Brand />
        <div className="flex items-center gap-3 text-xs text-slate-300">
          {authenticated ? <><button onClick={share} type="button" className="rounded-full border border-white/20 px-4 py-2.5 hover:border-[#6ae4ff] hover:text-[#6ae4ff]">{copied ? "Link copied" : "Copy hub link"}</button><button type="button" onClick={logout} className="hover:text-white px-1 py-2">Sign out</button></> : <span className="rounded-full border border-white/15 px-3 py-2">Private workspace</span>}
        </div>
      </header>
      {!authenticated ? <section className="grid min-h-[70vh] place-items-center py-12">
        <div className="w-full max-w-md rounded-[26px] border border-white/10 bg-[#1d293a] p-7 sm:p-9 shadow-xl">
          <p className="mb-4 text-xs uppercase tracking-[0.22em] text-[#6ae4ff]">BRHT / Team access</p>
          <h1 className="text-4xl font-bold leading-tight tracking-[-0.055em]">Everything we build.<br /><span className="text-[#6ae4ff]">In one place.</span></h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">Sign in with your existing BRHT team credentials to see the private project catalogue.</p>
          <form onSubmit={login} className="mt-8 space-y-4">
            <label className="block text-xs text-slate-300">Username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#17202e] px-4 py-3 text-base text-white outline-none focus:border-[#6ae4ff]" /></label>
            <label className="block text-xs text-slate-300">Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#17202e] px-4 py-3 text-base text-white outline-none focus:border-[#6ae4ff]" /></label>
            {error && <p role="alert" className="text-sm text-[#ffb5b5]">{error}</p>}
            <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6ae4ff] px-5 py-3 font-bold text-[#17202e] disabled:opacity-50">{busy ? "Signing in..." : "Open project hub"} <ArrowUpRight size={17} /></button>
          </form>
        </div>
      </section> : <>
        <section className="relative overflow-hidden py-11 sm:py-16 lg:py-20">
          <div className="absolute right-0 top-8 hidden lg:block text-[#6ae4ff]/10" aria-hidden="true"><AudioLines size={230} strokeWidth={0.7} /></div>
          <div className="relative">
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6ae4ff]"><span className="size-2 rounded-full bg-[#6ae4ff] shadow-[0_0_16px_#6ae4ff]" /> Team workspace</p>
            <h1 className="max-w-4xl text-[clamp(42px,7vw,80px)] font-semibold leading-[1.03] tracking-[-0.06em]">Everything we build.<br /><span className="text-[#6ae4ff]">In one place.</span></h1>
            <p className="mt-5 max-w-xl text-sm sm:text-lg leading-relaxed text-slate-300">Explore our businesses, prototypes, games and tools. One workspace for the BRHT team.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-300"><span><strong className="mr-1 text-white">{projects.length}</strong> projects</span><span><strong className="mr-1 text-white">{categories.length}</strong> categories</span><span><strong className="mr-1 text-white">{projects.reduce((count, p) => count + 1 + (p.links?.length ?? 0), 0)}</strong> launch links</span></div>
          </div>
        </section>
        <div className="sticky top-0 z-20 -mx-5 bg-[#17202e]/95 px-5 py-4 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 backdrop-blur-xl border-y border-white/10">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            <label className="flex w-full xl:w-80 shrink-0 items-center gap-3 rounded-full border border-white/15 bg-[#101a29] px-4 py-3">
              <Search size={18} className="text-slate-400 shrink-0" aria-hidden="true" /><input aria-label="Search projects" placeholder="Find a project..." value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 w-full bg-transparent text-base text-white placeholder:text-slate-400 outline-none" />
            </label>
            <nav aria-label="Project categories" className="flex gap-2 flex-wrap">
              {["All", ...categories].map((name) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)} className={"rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors " + (category === name ? "bg-[#6ae4ff] text-[#17202e] border-[#6ae4ff]" : "border-white/15 text-slate-200 hover:border-[#6ae4ff]/65")}>{name}</button>)}
            </nav>
            <span className="xl:ml-auto text-xs text-slate-400 whitespace-nowrap" aria-live="polite">{visible.length} shown</span>
          </div>
        </div>
        <div className="pb-14">
          {categories.map((name) => {
            const items = visible.filter((project) => project.category === name);
            return items.length > 0 ? <section key={name} className="pt-10 sm:pt-14">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <div><h2 className="text-2xl sm:text-3xl tracking-[-0.04em] font-semibold">{name} <span className="text-[#6ae4ff] text-base align-middle font-medium">{String(items.length).padStart(2,"0")}</span></h2><p className="mt-1 text-sm text-slate-300">{descriptions[name]}</p></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((project) => <ProjectCard key={project.href} project={project} />)}</div>
            </section> : null;
          })}
          {visible.length === 0 && <div className="py-20 text-center"><Search size={32} className="mx-auto mb-4 text-slate-400" /><h2 className="text-xl font-semibold">No matching projects</h2><p className="mt-2 text-sm text-slate-300">Try another search or category.</p><button onClick={() => { setQuery(""); setCategory("All"); }} type="button" className="mt-4 text-[#6ae4ff] underline underline-offset-4">Clear filters</button></div>}
        </div>
      </>}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-slate-400"><span>BRHT Intelligence · Project workspace</span><span className="flex items-center gap-1.5"><Eye size={14} /> Private team access · Not indexed</span></footer>
    </div>
  </main>;
}
