import type { CSSProperties } from "react";
import { ArrowUpRight, AudioLines, Calculator, Compass } from "lucide-react";
import styles from "./HubClient.module.css";

export type Project = {
  title: string;
  href: string;
  description: string;
  theme: string;
  image?: string;
  hero?: string;
};

const tones: Record<string, { background: string; ink: string }> = {
  cyan: { background: "#e6f0f8", ink: "#2d6799" },
  purple: { background: "#eee8f7", ink: "#7658a3" },
  gold: { background: "#f2ead6", ink: "#92631a" },
  green: { background: "#e3f0e8", ink: "#317458" },
  orange: { background: "#f6e8dc", ink: "#ac612b" },
};

function DashboardArt() {
  return <div className={styles.dashboardArt}>
    <div className={styles.windowChrome}><i /><i /><i /></div>
    <div className={styles.windowBody}>
      <div className={styles.windowSidebar}><b /><b /><b /><b /></div>
      <div className={styles.windowContent}>
        <div className={styles.mockTiles}>{[0, 1, 2].map((n) => <div key={n}><i /><b /><span /></div>)}</div>
        <svg className={styles.mockChart} viewBox="0 0 240 84" preserveAspectRatio="none">
          {[18, 40, 62].map((y) => <path key={y} d={"M0 " + y + " H240"} stroke="#e5eaf2" />)}
          <path d="M0 65 C20 64 26 49 44 52 S67 62 82 43 S106 48 123 31 S150 46 166 26 S191 39 207 16 S227 21 240 5 V84 H0 Z" fill="#e4effa" />
          <path d="M0 65 C20 64 26 49 44 52 S67 62 82 43 S106 48 123 31 S150 46 166 26 S191 39 207 16 S227 21 240 5" fill="none" stroke="#347dbb" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  </div>;
}

function ProjectArt({ project }: { project: Project }) {
  const tone = tones[project.theme] ?? tones.cyan;
  const isScene = Boolean(project.image && project.hero);
  const artStyle = { "--art-background": tone.background, "--art-ink": tone.ink } as CSSProperties;
  return <div aria-hidden="true" className={styles.art} style={artStyle}>
    {project.image && <div className={styles.artImage} style={{ backgroundImage: 'url("' + project.image + '")' }} />}
    {project.hero && <div className={styles.heroArt} style={{ backgroundImage: 'url("' + project.hero + '")' }} />}
    {!project.image && !project.hero && (
      project.href === "/dashboards/fable-fury" ? <DashboardArt /> :
      project.href === "/" ? <span className={styles.homeWordmark}>brht<span>.</span></span> :
      project.href === "/loan-practice" ? <Calculator className={styles.artIcon} strokeWidth={1.35} /> :
      <Compass className={styles.artIcon} strokeWidth={1.35} />
    )}
    {isScene && <><div className={styles.sceneShade} /><span className={styles.artWordmark}>FABLE FURY<span>BRAWL 3</span></span></>}
  </div>;
}

export default function HubClient({ projects }: { projects: Project[] }) {
  return <div className={styles.page}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <a href="/" aria-label="BRHT homepage" className={styles.brand}>
          <AudioLines size={24} strokeWidth={1.8} aria-hidden="true" />
          <span>brht<span className={styles.brandDot}>.</span></span>
        </a>
        <h1>Hub</h1>
      </div>
    </header>
    <main className={styles.content}>
      <span id="hub-new-tab" className={styles.srOnly}>Opens in a new tab.</span>
      <ul className={styles.grid} aria-label="Sites" role="list">
        {projects.map((project, index) => {
          const titleId = "hub-site-" + index;
          const descriptionId = titleId + "-description";
          return <li key={project.href}>
            <a className={styles.card} href={project.href} target="_blank" rel="noopener noreferrer" aria-labelledby={titleId} aria-describedby={descriptionId + " hub-new-tab"}>
              <ProjectArt project={project} />
              <div className={styles.cardBody}>
                <div className={styles.cardHeading}>
                  <h2 id={titleId}>{project.title}</h2>
                  <ArrowUpRight className={styles.arrow} size={18} strokeWidth={1.7} aria-hidden="true" />
                </div>
                <p id={descriptionId}>{project.description}</p>
              </div>
            </a>
          </li>;
        })}
      </ul>
    </main>
  </div>;
}
