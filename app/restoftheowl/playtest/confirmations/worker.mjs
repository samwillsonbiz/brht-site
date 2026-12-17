import { createHash, timingSafeEqual } from "node:crypto";
import { owlPost, singleMailbox } from "../register.mjs";
import { subject, text, html } from "./email.mjs";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function handleMail(request, post = owlPost) {
  const reply = (status, data = {}) =>
    Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
  // Only the private studio script knows the random bearer key. BRHT holds its digest.
  const expected = process.env.OWL_MAILER_SHA256 || "";
  const auth = request.headers.get("authorization") || "";
  if (!/^[a-f0-9]{64}$/.test(expected) || !/^Bearer [a-f0-9]{64}$/.test(auth)) return reply(401);
  const digest = createHash("sha256").update(auth.slice(7)).digest();
  if (!timingSafeEqual(digest, Buffer.from(expected, "hex"))) return reply(401);

  try {
    const action = request.headers.get("x-owl-action");
    if (action === "check") return reply(200, { ready: true });
    if (action === "finish") {
      const receipt = request.headers.get("x-owl-receipt") || "";
      if (!uuid.test(receipt)) return reply(400);
      await post("rpc/owl_finish_confirmation", { receipt });
      return reply(200, { finished: true });
    }
    if (action !== "claim") return reply(400);
    const result = await post("rpc/owl_claim_confirmation", {});
    const job = await result.json();
    if (!job) return reply(200, { pending: false });
    if (!uuid.test(job.id) || !singleMailbox(job.to)) return reply(422);
    return reply(200, { pending: true, id: job.id, to: job.to, subject, text, html });
  } catch {
    return reply(503);
  }
}
