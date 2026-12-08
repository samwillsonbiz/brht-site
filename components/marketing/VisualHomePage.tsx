import Image from "next/image";
import { BarChart3, Check, Database, Layers3, MessageSquareText, Workflow } from "lucide-react";
import { EnquiryButton, VisualMobileNav } from "./VisualHomeControls";
import { IntelligencePreview, ReportingPreview, WorkflowPreview } from "./CapabilityPreviews";
import type { HomeDemoData } from "./home-data";
import s from "./VisualHomePage.module.css";

const sources = [
  { name: "Shopify", logo: "/logos/Shopify.svg" },
  { name: "Amazon", logo: "/logos/Amazon.svg" },
  { name: "Kickstarter" },
  { name: "BackerKit" },
  { name: "Meta", logo: "/logos/Meta.svg" },
  { name: "Google Ads", logo: "/logos/Googleads.svg" },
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
      <span className={s.brandIcon} aria-hidden="true"><i /><i /><i /><i /></span>
      <span className={s.brandWord}>brht<span>.</span></span>
      <small>INTELLIGENCE</small>
    </a>
  );
}

function SourceNames({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? s.toolNames : s.sourceNames} aria-label="Connected business tools">
      {sources.map((source) => (
        <li key={source.name}>
          {source.logo && <Image src={source.logo} width={24} height={24} alt="" />}
          <span>{source.name}</span>
        </li>
      ))}
    </ul>
  );
}

function Money({ value, currency = "USD" }: { value: number | null | undefined; currency?: string }) {
  if (value === null || value === undefined) return <span aria-label="Unavailable">—</span>;
  return <span>{new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(value)}</span>;
}

function NumberValue({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span aria-label="Unavailable">—</span>;
  return <span>{new Intl.NumberFormat("en-US").format(value)}</span>;
}

function LiveDashboard({ demo }: { demo: HomeDemoData | null }) {
  const channels = demo?.revenueChannels ?? [];
  const maxRevenue = Math.max(1, ...channels.map((channel) => Math.abs(channel.revenue)));
  const allSourcesHealthy = !!demo?.totalSources && demo.healthySources === demo.totalSources;

  return (
    <figure className={s.dashboardFigure}>
      <div className={s.dashboardWindow} aria-label="Fable Fury connected business overview">
        <div className={s.windowSidebar} aria-hidden="true">
          <span className={s.windowBrand}>b<span>.</span></span>
          <span className={s.sidebarActive}><BarChart3 size={20} /></span>
          <span><Layers3 size={20} /></span>
          <span><Database size={20} /></span>
          <span className={s.sidebarBottom}>FF</span>
        </div>
        <div className={s.windowMain}>
          <div className={s.windowTitleRow}>
            <div>
              <span className={s.windowEyebrow}>CONNECTED COMMERCE</span>
              <h3>Fable Fury <span>Overview</span></h3>
            </div>
            <span className={s.windowRange}>All time</span>
          </div>
          <dl className={s.windowMetrics}>
            <div>
              <dt>Reconciled revenue</dt>
              <dd><Money value={demo?.revenue} currency={demo?.currency} /></dd>
              <span>Across operational channels</span>
            </div>
            <div>
              <dt>Recorded orders</dt>
              <dd><NumberValue value={demo?.orders} /></dd>
              <span>Connected sources</span>
            </div>
            <div>
              <dt>Paid media spend</dt>
              <dd><Money value={demo?.adSpend} currency={demo?.currency} /></dd>
              <span>Kept separate from revenue</span>
            </div>
          </dl>
          <div className={s.windowCharts}>
            <div className={s.channelPanel}>
              <div className={s.panelHeading}><h4>Revenue by channel</h4><span>Reconciled</span></div>
              {channels.length ? (
                <ul className={s.graphRows}>
                  {channels.slice(0, 5).map((channel) => (
                    <li className={s.graphRow} key={channel.name}>
                      <div className={s.graphLabel}>
                        <span>{channel.name}</span>
                        <strong><Money value={channel.revenue} currency={demo?.currency} /></strong>
                      </div>
                      <div className={s.graphTrack} aria-hidden="true">
                        <span style={{ width: `${Math.min(100, (Math.abs(channel.revenue) / maxRevenue) * 100)}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className={s.dataEmpty}>
                  <BarChart3 size={32} aria-hidden="true" />
                  <p>{demo ? "No channel revenue recorded for this period." : "Live figures are temporarily unavailable."}</p>
                  <span>{demo ? "Connected channels will appear here." : "This view will return when the data connection is available."}</span>
                </div>
              )}
            </div>
            <div className={s.stockPanel}>
              <div className={s.panelHeading}><h4>Inventory watch</h4><span>Products</span></div>
              {demo?.inventoryProducts.length ? (
                <ul className={s.stockList}>
                  {demo.inventoryProducts.map((product) => (
                    <li className={s.stockRow} key={product.name}>
                      <span>{product.name}</span>
                      <div>
                        <strong><NumberValue value={product.available} /> available</strong>
                        <small>{product.daysOfCover === null ? "Cover unavailable" : `${Math.round(product.daysOfCover)} days of cover`}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className={s.stockEmpty}>Inventory figures are currently unavailable.</p>}
              <div className={s.sourceHealth}>
                <i className={allSourcesHealthy ? s.healthDot : s.healthPending} aria-hidden="true" />
                <span>{demo?.totalSources ? `${demo.healthySources} of ${demo.totalSources} checks healthy` : "Connection status unavailable"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className={s.dashboardCaption}>
        <span>Fable Fury · Connected business view</span>
        <span>{demo ? `Live connected data · ${demo.currency}` : "Live data temporarily unavailable"}</span>
      </figcaption>
    </figure>
  );
}

export default function VisualHomePage({ demo }: { demo: HomeDemoData | null }) {
  return (
    <div id="top" className={s.page}>
      <a className={s.skip} href="#main">Skip to content</a>
      <header className={`${s.container} ${s.header}`}>
        <Brand />
        <nav className={s.desktopNav} aria-label="Main navigation">
          <a href="#work">The work</a>
          <a href="#system">How it works</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className={s.headerActions}>
          <div className={s.desktopEnquiry}><EnquiryButton /></div>
          <VisualMobileNav />
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className={`${s.container} ${s.hero}`} aria-labelledby="hero-title">
          <h1 id="hero-title"><span>Your business.</span><span>Finally <em>connected.</em></span></h1>
          <p>One clear picture of your business. And a smarter way to run it.</p>
          <div className={s.heroActions}>
            <EnquiryButton />
            <a className={s.textAction} href="#work">See how it works <span aria-hidden="true">↓</span></a>
          </div>
        </section>

        <section className={s.workSection} id="work" aria-labelledby="work-title">
          <div className={s.container}>
            <div className={s.sectionHeading}>
              <span className={s.overline}>BUILT FOR FABLE FURY</span>
              <h2 id="work-title">Less digging. More knowing.</h2>
              <p>Revenue, inventory and advertising. Together in one view.</p>
            </div>
            <LiveDashboard demo={demo} />
            <SourceNames />
          </div>
        </section>

        <section className={`${s.container} ${s.systemSection}`} id="system" aria-labelledby="system-title">
          <div className={s.sectionHeading}>
            <h2 id="system-title">Your tools. One operating system.</h2>
            <p>Keep the tools you use. Bring the information together.</p>
          </div>
          <div className={s.systemFlow} aria-label="Your existing tools connect through BRHT to reporting, automation and AI">
            <div className={s.toolsPanel}>
              <span className={s.flowLabel}>YOUR TOOLS</span>
              <SourceNames compact />
            </div>
            <span className={s.flowConnector} aria-hidden="true" />
            <div className={s.flowCenter}>
              <strong>brht<span>.</span></strong>
              <span>ONE FOUNDATION</span>
            </div>
            <span className={s.flowConnector} aria-hidden="true" />
            <div className={s.flowOutputs}>
              <div><BarChart3 size={25} strokeWidth={1.6} aria-hidden="true" /><span>Reporting</span></div>
              <div><Workflow size={25} strokeWidth={1.6} aria-hidden="true" /><span>Automation</span></div>
              <div><MessageSquareText size={25} strokeWidth={1.6} aria-hidden="true" /><span>AI</span></div>
            </div>
          </div>
        </section>

        <section className={`${s.container} ${s.capabilitySection}`} id="capabilities" aria-labelledby="capabilities-title">
          <div className={s.sectionHeading}>
            <h2 id="capabilities-title">See. Move. Think.</h2>
            <p>Three ways to put your business data to work.</p>
          </div>
          <div className={s.capabilityGrid}>
            <article className={s.capabilityCard}>
              <h3>See.</h3>
              <p className={s.capabilityType}>Business intelligence</p>
              <ReportingPreview demo={demo} />
              <p className={s.capabilityBenefit}>Every channel. One reliable picture.</p>
            </article>
            <article className={s.capabilityCard}>
              <h3>Move.</h3>
              <p className={s.capabilityType}>Workflow automation</p>
              <WorkflowPreview />
              <p className={s.capabilityBenefit}>The routine work happens without you.</p>
            </article>
            <article className={s.capabilityCard}>
              <h3>Think.</h3>
              <p className={s.capabilityType}>AI with context</p>
              <IntelligencePreview />
              <p className={s.capabilityBenefit}>Answers that understand your business.</p>
            </article>
          </div>
        </section>

        <section className={s.differenceSection} id="difference" aria-labelledby="difference-title">
          <div className={`${s.container} ${s.differenceInner}`}>
            <h2 id="difference-title">Built around<br />your business.</h2>
            <p>Your systems. Your logic. Your domain.</p>
          </div>
        </section>

        <section className={`${s.container} ${s.pricingSection}`} id="pricing" aria-labelledby="pricing-title">
          <div className={s.sectionHeading}><h2 id="pricing-title">Start with clarity. Build from there.</h2></div>
          <div className={s.planGrid}>
            {plans.map((plan) => (
              <article className={s.planCard} key={plan.name}>
                <div className={s.planHeading}><h3>{plan.name}</h3><p>{plan.short}</p></div>
                <div className={s.planPrice}>
                  <strong>{plan.price}<small> / mo</small></strong>
                  <span>{plan.setup}</span>
                </div>
                <ul className={s.planFeatures} aria-label={`${plan.name} includes`}>
                  {plan.features.map((feature) => <li key={feature}><Check size={17} aria-hidden="true" /><span>{feature}</span></li>)}
                </ul>
                <div className={s.planAction}><EnquiryButton plan={plan.name} /></div>
              </article>
            ))}
          </div>
          <p className={s.pricingFootnote}>Pricing, setup costs, currency and infrastructure requirements are confirmed during scoping.</p>
        </section>

        <div className={s.closing}>
          <section className={`${s.container} ${s.finalSection}`} id="contact" aria-labelledby="contact-title">
            <div><h2 id="contact-title">Let’s connect<br />your business.</h2><p>Tell us what you use and where the work gets stuck.</p></div>
            <EnquiryButton variant="light" />
          </section>
          <footer className={`${s.container} ${s.footer}`}>
            <Brand />
            <span>© {new Date().getUTCFullYear()} BRHT Intelligence</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
