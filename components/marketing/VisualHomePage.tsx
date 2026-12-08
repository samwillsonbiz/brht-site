import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Database,
  Layers3,
  MoveUpRight,
} from "lucide-react";
import { EnquiryButton, VisualMobileNav } from "./VisualHomeControls";
import type { HomeDemoData } from "./home-data";
import s from "./VisualHomePage.module.css";

const demoUrl = "/dashboards/fable-fury?range=max";

const sources = [
  { name: "Shopify", logo: "/logos/Shopify.svg" },
  { name: "Amazon", logo: "/logos/Amazon.svg" },
  { name: "Kickstarter" },
  { name: "BackerKit" },
  { name: "Meta Ads", logo: "/logos/Meta.svg" },
  { name: "Google Ads", logo: "/logos/Googleads.svg" },
];

const capabilities = [
  {
    number: "01",
    word: "See.",
    title: "Business intelligence",
    description: "Every channel. One reliable picture.",
    image: "/process/discovery.png",
  },
  {
    number: "02",
    word: "Move.",
    title: "Workflow automation",
    description: "The routine work happens without you.",
    image: "/process/automation.png",
  },
  {
    number: "03",
    word: "Think.",
    title: "AI with context",
    description: "Answers that understand your business.",
    image: "/process/evolution.png",
  },
];

const plans = [
  {
    name: "Intelligence Foundation",
    short: "The whole picture.",
    price: "$1,500",
    setup: "$5,000+ setup",
    features: [
      "Up to 4 core integrations",
      "Centralized data foundation",
      "Custom executive dashboard",
      "Pipeline monitoring and monthly iteration",
    ],
  },
  {
    name: "Automation Layer",
    short: "Visibility that takes action.",
    price: "$2,500",
    setup: "$8,000+ setup",
    features: [
      "Everything in Foundation",
      "Workflow and process automation",
      "Alerts and operational handoffs",
      "Priority iteration",
    ],
  },
  {
    name: "BrightOps AI",
    short: "Your business, understood.",
    price: "$4,000+",
    setup: "$15,000+ setup",
    features: [
      "Everything in Automation",
      "AI summaries and anomaly detection",
      "Forecasting support",
      "Executive strategy reporting",
    ],
  },
];

function Brand() {
  return (
    <a href="#top" className={s.brand} aria-label="BRHT Intelligence home">
      <span className={s.brandIcon} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={s.brandWord}>brht<span>.</span></span>
      <small>INTELLIGENCE</small>
    </a>
  );
}

function Money({
  value,
  currency = "USD",
}: {
  value: number | null | undefined;
  currency?: string;
}) {
  if (value === null || value === undefined) return <span>—</span>;
  return (
    <span>
      {new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(value)}
    </span>
  );
}

function NumberValue({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span>—</span>;
  return <span>{new Intl.NumberFormat("en-US").format(value)}</span>;
}

function LiveDashboard({ demo }: { demo: HomeDemoData | null }) {
  const channels = demo?.revenueChannels ?? [];
  const maxRevenue = Math.max(1, ...channels.map((channel) => Math.abs(channel.revenue)));

  return (
    <a
      className={s.dashboardWindow}
      href={demoUrl}
      aria-label="Open the live Fable Fury business dashboard"
    >
      <div className={s.windowHeader}>
        <span className={s.browserDots} aria-hidden="true"><i /><i /><i /></span>
        <span className={s.windowAddress}>brht.ai / dashboards / fable-fury</span>
        <span className={s.windowLive}><i /> LIVE BUILD</span>
      </div>
      <div className={s.windowContent}>
        <div className={s.windowSidebar} aria-hidden="true">
          <span className={s.windowBrand}>b<span>.</span></span>
          <span className={s.sidebarActive}><Layers3 size={17} /></span>
          <span><Database size={16} /></span>
          <span className={s.sidebarBottom}>FF</span>
        </div>
        <div className={s.windowMain}>
          <div className={s.windowTitleRow}>
            <div>
              <span className={s.windowEyebrow}>CONNECTED COMMERCE / ALL TIME</span>
              <h3>Fable Fury <span>Overview</span></h3>
            </div>
            <span className={s.windowRange}>All time <ChevronDown size={13} /></span>
          </div>
          <div className={s.windowMetrics}>
            <div>
              <small>Reconciled revenue</small>
              <strong><Money value={demo?.revenue} currency={demo?.currency} /></strong>
              <span className={s.windowMetricHint}>Across operational channels</span>
            </div>
            <div>
              <small>Recorded orders</small>
              <strong><NumberValue value={demo?.orders} /></strong>
              <span className={s.windowMetricHint}>Connected sources</span>
            </div>
            <div>
              <small>Paid media spend</small>
              <strong><Money value={demo?.adSpend} currency={demo?.currency} /></strong>
              <span className={s.windowMetricHint}>Kept separate from revenue</span>
            </div>
          </div>
          <div className={s.windowCharts}>
            <div className={s.channelPanel}>
              <div className={s.panelHeading}>
                <strong>Revenue by channel</strong>
                <span>Reconciled</span>
              </div>
              {channels.length ? (
                <div className={s.graphRows}>
                  {channels.slice(0, 5).map((channel) => (
                    <div className={s.graphRow} key={channel.name}>
                      <div className={s.graphLabel}>
                        <span>{channel.name}</span>
                        <b><Money value={channel.revenue} currency={demo?.currency} /></b>
                      </div>
                      <div className={s.graphTrack}>
                        <span style={{ width: `${Math.max(2, (Math.abs(channel.revenue) / maxRevenue) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={s.graphFallback} aria-label="Data preview">
                  <span /><span /><span /><span />
                  <p>Open the dashboard to explore the connected data.</p>
                </div>
              )}
            </div>
            <div className={s.stockPanel}>
              <div className={s.panelHeading}>
                <strong>Inventory watch</strong>
                <span>Products</span>
              </div>
              {demo?.inventoryProducts.length ? (
                demo.inventoryProducts.map((product) => (
                  <div className={s.stockRow} key={product.name}>
                    <span>{product.name}</span>
                    <strong><NumberValue value={product.available} /> available</strong>
                    <small>
                      {product.daysOfCover === null
                        ? "Cover unavailable"
                        : `${Math.round(product.daysOfCover)} days of cover`}
                    </small>
                  </div>
                ))
              ) : (
                <p className={s.stockEmpty}>Product-level inventory from connected sources.</p>
              )}
              <div className={s.sourceHealth}>
                <i className={demo ? s.healthDot : s.healthPending} />
                {demo?.totalSources
                  ? `${demo.healthySources} of ${demo.totalSources} checks healthy`
                  : "Connection status in dashboard"}
              </div>
            </div>
          </div>
        </div>
      </div>
      <span className={s.openDashboard}>OPEN LIVE DASHBOARD <ArrowUpRight size={16} /></span>
    </a>
  );
}

export default function VisualHomePage({ demo }: { demo: HomeDemoData | null }) {
  return (
    <div id="top" className={s.page}>
      <a className={s.skip} href="#main">Skip to content</a>
      <header className={s.header}>
        <Brand />
        <nav className={s.desktopNav} aria-label="Main navigation">
          <a href="#work">The work</a>
          <a href="#system">The system</a>
          <a href="#capabilities">What we do</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className={s.headerActions}>
          <EnquiryButton label="Let's talk" />
          <VisualMobileNav />
        </div>
      </header>

      <main id="main">
        <section className={s.hero} aria-labelledby="hero-title">
          <Image
            src="/visual/brht-command-center.avif"
            alt=""
            fill
            priority
            quality={80}
            sizes="100vw"
            className={s.heroImage}
          />
          <div className={s.heroShade} />
          <div className={s.heroInner}>
            <div className={s.heroCopy}>
              <span className={s.eyebrow}><i /> BUSINESS INTELLIGENCE / AUTOMATION / AI</span>
              <h1 id="hero-title">Your business.<br />Finally <em>connected.</em></h1>
              <p>One clear picture of your business. And a smarter way to run it.</p>
              <div className={s.heroActions}>
                <EnquiryButton label="Build your operating system" />
                <a className={s.textAction} href={demoUrl}>
                  See it working <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
          </div>
          <div className={s.heroFooter}>
            <span>YOUR SYSTEMS. YOUR LOGIC. YOUR DOMAIN.</span>
            <a href="#work">SCROLL TO EXPLORE <ArrowDown size={14} /></a>
          </div>
        </section>

        <section className={s.workSection} id="work">
          <div className={s.sectionTitleRow}>
            <div>
              <span className={s.sectionIndex}>01 / NOT A SLIDE DECK</span>
              <h2>See the actual thing.</h2>
            </div>
            <p>Fable Fury runs across ecommerce, advertising and crowdfunding. This is its connected operating view.</p>
          </div>
          <div className={s.workGrid}>
            <div className={s.liveCanvas}>
              <LiveDashboard demo={demo} />
            </div>
            <aside className={s.workAside}>
              <span className={s.overline}>LIVE CASE STUDY</span>
              <h3>Less digging.<br /><em>More knowing.</em></h3>
              <p>Multiple businesses systems, reconciled into one place to see revenue, inventory and what needs attention.</p>
              <div className={s.connectedSources}>
                {sources.map((source) => (
                  <div key={source.name} title={source.name}>
                    {source.logo
                      ? <Image src={source.logo} width={27} height={27} alt={source.name} />
                      : <span>{source.name === "Kickstarter" ? "K" : "B"}</span>}
                  </div>
                ))}
              </div>
              <a className={s.inlineLink} href={demoUrl}>
                Explore the live Fable Fury build <ArrowUpRight size={18} />
              </a>
              <span className={s.caseDisclaimer}>
                {demo ? "Numbers are pulled from the live connected data." : "Live figures are currently unavailable. Explore the dashboard directly."}
              </span>
            </aside>
          </div>
        </section>

        <section className={s.systemSection} id="system">
          <Image
            src="/process/integration.png"
            alt=""
            fill
            sizes="100vw"
            className={s.systemImage}
          />
          <div className={s.systemShade} />
          <div className={s.systemBody}>
            <div className={s.systemHeadline}>
              <span className={s.sectionIndex}>02 / THE FOUNDATION</span>
              <h2>Your tools.<br />One <em>operating system.</em></h2>
              <p>No platform migration. No disconnected spreadsheets. Just your actual business, working together.</p>
            </div>
            <div className={s.systemFlow} aria-label="Your existing tools become one data foundation powering dashboards, automation and AI">
              <div>
                <small>YOUR TOOLS</small>
                <strong>Commerce / Ads / CRM</strong>
                <span>Existing systems</span>
              </div>
              <span className={s.flowArrow}><ArrowRight size={22} /></span>
              <div className={s.flowCenter}>
                <small>ONE FOUNDATION</small>
                <strong>brht<span>.</span></strong>
                <span>Connected + reconciled</span>
              </div>
              <span className={s.flowArrow}><ArrowRight size={22} /></span>
              <div>
                <small>THE OUTPUT</small>
                <strong>Decisions / Action / AI</strong>
                <span>Built around your logic</span>
              </div>
            </div>
          </div>
        </section>

        <section className={s.capabilitySection} id="capabilities">
          <div className={s.sectionTitleRow}>
            <div>
              <span className={s.sectionIndex}>03 / WHAT BECOMES POSSIBLE</span>
              <h2>See. Move. Think.</h2>
            </div>
            <p>Three capabilities. One connected foundation underneath.</p>
          </div>
          <div className={s.capabilityGrid}>
            {capabilities.map((item) => (
              <article className={s.capabilityCard} key={item.number}>
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 33vw"
                  className={s.capabilityImage}
                />
                <div className={s.capabilityShade} />
                <div className={s.capabilityTop}>
                  <span>{item.number} / BRHT</span>
                  <MoveUpRight size={23} aria-hidden="true" />
                </div>
                <div className={s.capabilityCopy}>
                  <h3>{item.word}</h3>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={s.differenceSection} id="difference">
          <div>
            <span className={s.sectionIndex}>04 / MADE FOR YOUR BUSINESS</span>
            <h2>Not another dashboard.<br /><em>Your operating layer.</em></h2>
          </div>
          <div className={s.differenceDetails}>
            <p>BRHT is a custom-built experience on your domain, shaped around the metrics, workflows and decisions that matter to you.</p>
            <details>
              <summary>How is this different from Power BI? <ChevronDown size={19} /></summary>
              <div className={s.differenceBody}>
                <p><strong>BRHT</strong> is built around your business: custom experience, reporting logic, connected workflows and AI on your own domain. No BRHT per-viewer product licence; total cost depends on scope and infrastructure.</p>
                <p><strong>Power BI</strong> is a mature reporting platform with strong self-service analysis and enterprise governance. It can be a better fit for Microsoft-centric organizations needing turnkey BI tools. Licensing or capacity costs may apply.</p>
                <a href="https://www.microsoft.com/en-us/microsoft-fabric/features/power-bi/pricing" target="_blank" rel="noopener noreferrer">Power BI pricing <ArrowUpRight size={14} /></a>
              </div>
            </details>
          </div>
        </section>

        <section className={s.pricingSection} id="pricing">
          <div className={s.sectionTitleRow}>
            <div>
              <span className={s.sectionIndex}>05 / LET'S BUILD</span>
              <h2>Start with clarity.<br />Build from there.</h2>
            </div>
            <p>One foundation. Three ways to move forward.</p>
          </div>
          <div className={s.planGrid}>
            {plans.map((plan, index) => (
              <article className={s.planCard} key={plan.name}>
                <span className={s.planNumber}>/ 0{index + 1}{index === 1 ? " — MOST POPULAR" : ""}</span>
                <h3>{plan.name}</h3>
                <p>{plan.short}</p>
                <div className={s.planPrice}>
                  <strong>{plan.price}<small> / mo</small></strong>
                  <span>{plan.setup}</span>
                </div>
                <details className={s.planFeatures}>
                  <summary>What's included <ChevronDown size={16} /></summary>
                  <ul>
                    {plan.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}
                  </ul>
                </details>
                <a href="#contact" className={s.planLink} aria-label={`Discuss ${plan.name}`}>
                  Discuss this option <ArrowUpRight size={16} />
                </a>
              </article>
            ))}
          </div>
          <small className={s.pricingFootnote}>Pricing, setup costs, currency and infrastructure requirements are confirmed during scoping.</small>
        </section>

        <section className={s.finalSection} id="contact">
          <Image src="/process/evolution.png" alt="" fill sizes="100vw" className={s.finalImage} />
          <div className={s.finalShade} />
          <div className={s.finalBody}>
            <span className={s.sectionIndex}>LET'S MAKE IT WORK</span>
            <h2>Bring everything<br /><em>together.</em></h2>
            <p>Your business is already generating the answers. Let’s make them useful.</p>
            <div className={s.finalActions}>
              <EnquiryButton label="Book an operations audit" />
              <a href={demoUrl}>See the live build <ArrowUpRight size={17} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div>
          <Brand />
          <p>Business intelligence, automation and AI.<br />Built around the way you work.</p>
        </div>
        <div className={s.footerLinks}>
          <a href="/hub">Project hub</a>
          <a href={demoUrl}>Live build</a>
          <a href="mailto:samwillsonbiz@gmail.com">Email BRHT <ArrowUpRight size={14} /></a>
          <span>© {new Date().getUTCFullYear()} BRHT Intelligence</span>
        </div>
      </footer>
    </div>
  );
}
