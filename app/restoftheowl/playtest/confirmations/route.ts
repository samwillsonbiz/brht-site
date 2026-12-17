import { handleMail } from "./worker.mjs";

export async function POST(request: Request) {
  return handleMail(request);
}
