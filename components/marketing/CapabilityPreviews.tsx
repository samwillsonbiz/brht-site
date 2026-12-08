import type { HomeDemoData } from "./home-data";
import s from "./CapabilityPreviews.module.css";

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    // Preserve the source's currency rather than silently assuming USD.
    return `${currency} ${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 0,
    }).format(value)}`.trim();
  }
}

export function ReportingPreview({ demo }: { demo: HomeDemoData | null }) {
  const revenue = demo?.revenue;
  const hasRevenue = revenue !== null && revenue !== undefined && Number.isFinite(revenue);
  const channels = (demo?.revenueChannels ?? [])
    .filter((channel) => Number.isFinite(channel.revenue))
    .slice(0, 4);
  const largestChannel = Math.max(0, ...channels.map((channel) => Math.abs(channel.revenue)));

  return (
    <figure className={`${s.preview} ${s.reporting}`} aria-label="Fable Fury revenue by channel">
      <figcaption className={s.caption}>Fable Fury · All time</figcaption>
      <div className={s.revenue}>
        <span className={s.label}>Reconciled revenue</span>
        <strong className={hasRevenue ? s.revenueValue : s.unavailableValue}>
          {hasRevenue && demo ? formatMoney(revenue, demo.currency) : "Currently unavailable"}
        </strong>
      </div>
      {channels.length && demo ? (
        <ul className={s.channels} aria-label="Revenue by channel">
          {channels.map((channel) => (
            <li className={s.channel} key={channel.name}>
              <div className={s.channelLabel}>
                <span>{channel.name}</span>
                <strong>{formatMoney(channel.revenue, demo.currency)}</strong>
              </div>
              <span className={s.track} aria-hidden="true">
                <span
                  style={{
                    width: `${largestChannel ? (Math.abs(channel.revenue) / largestChannel) * 100 : 0}%`,
                  }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.emptyState}>
          <span className={s.emptyRule} aria-hidden="true" />
          <p>Channel totals will appear when connected data is available.</p>
        </div>
      )}
    </figure>
  );
}

const workflowSteps = ["Order received", "Inventory updated", "Team notified"];

export function WorkflowPreview() {
  return (
    <figure className={`${s.preview} ${s.workflow}`} aria-label="Example automated order workflow">
      <figcaption className={s.caption}>Example workflow</figcaption>
      <ol className={s.steps}>
        {workflowSteps.map((step) => (
          <li className={s.step} key={step}>
            <span className={s.complete} aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" focusable="false">
                <path d="m5.5 10 3 3 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className={s.stepLabel}>{step}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function IntelligencePreview() {
  return (
    <figure className={`${s.preview} ${s.intelligence}`} aria-label="Example business question and illustrative answer">
      <figcaption className={s.caption}>Example question</figcaption>
      <div className={s.conversation}>
        <p className={s.question}>What needs my attention?</p>
        <div className={s.answer}>
          <span className={s.answerBrand} aria-hidden="true">b<span>.</span></span>
          <div className={s.answerContent}>
            <p>Inventory and ad spend need a closer look.</p>
            <div className={s.sourceTags} aria-label="Example information sources">
              <span>Inventory</span>
              <span>Advertising</span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
