import { readFile } from "node:fs/promises";
import path from "node:path";

// Serve the same standalone document as the kit. No global BRHT styles or scripts.
export const dynamic = "force-static";

export async function GET() {
  const page = await readFile(
    path.join(process.cwd(), "public/restoftheowl/index.html"),
    "utf8",
  );
  return new Response(page.replaceAll('="./', '="/restoftheowl/'), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
