// One mailbox per row. In particular, never let a comma or line break add a recipient.
export function singleMailbox(email) {
  if (typeof email !== "string" || email.length > 254) return false;
  const parts = email.split("@");
  if (parts.length !== 2 || parts[0].length > 64 || email.includes("..")) return false;
  return /^[a-z0-9!#$%&'*+/=?^_{|}~\x60-]+(?:\.[a-z0-9!#$%&'*+/=?^_{|}~\x60-]+)*$/i.test(parts[0])
    && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(parts[1]);
}

// A duplicate gets the same response as a new signup without resetting its confirmation.
export async function register(request, save, preview = false) {
  const result = (status) =>
    Response.json(
      { accepted: status === 200, preview },
      {
        status,
        headers: { "Cache-Control": "no-store" },
      },
    );
  const origin = request.headers.get("origin");
  // Behind a proxy the internal request URL may use a different host or scheme.
  const host = request.headers.get("host") || new URL(request.url).host;
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) return result(403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return result(415);
  if (Number(request.headers.get("content-length")) > 1024) return result(413);
  let email;
  try {
    const body = await request.text();
    if (body.length > 1024) return result(413);
    const data = JSON.parse(body);
    email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    if (data.company || !singleMailbox(email)) return result(400);
  } catch {
    return result(400);
  }
  try {
    await save(email);
    return result(200);
  } catch {
    return result(503);
  }
}

export async function owlPost(path, body, prefer) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Invitations unavailable");
  const response = await fetch(new URL("/rest/v1/" + path, url), {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      ...(key.startsWith("sb_secret_") ? {} : { Authorization: "Bearer " + key }),
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Registration failed");
  return response;
}

export async function saveInvite(email) {
  await owlPost("owl_playtest?on_conflict=email", { email }, "resolution=ignore-duplicates,return=minimal");
}
