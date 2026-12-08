import type { Metadata } from "next";
import VisualHomePage from "@/components/marketing/VisualHomePage";
import { toHomeDemo } from "@/components/marketing/home-data";
import { getOrganizationDashboardData } from "@/lib/brht-dashboard/data";

export const revalidate = 60;
export const metadata: Metadata = {
  title: {
    absolute: "BRHT Intelligence — Business Intelligence, Automation & AI",
  },
  description:
    "BRHT connects your systems into one working operating layer: live business intelligence, automation and AI, built around your business.",
  alternates: { canonical: "https://www.brht.ai" },
};

export default async function Page() {
  let demo = null;
  try {
    demo = toHomeDemo(await getOrganizationDashboardData("fable-fury", "max"));
  } catch {
    // Keep the marketing page available when the data service is unavailable.
  }
  return <VisualHomePage demo={demo} />;
}
