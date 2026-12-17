import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import vm from "node:vm";
import { register, singleMailbox } from "../app/restoftheowl/playtest/register.mjs";
import { handleMail } from "../app/restoftheowl/playtest/confirmations/worker.mjs";
import { html, text, subject } from "../app/restoftheowl/playtest/confirmations/email.mjs";

const base = "https://www.brht.ai/restoftheowl/playtest";
const to = "test+one@example.org";
const id = randomUUID();
const key = randomBytes(32).toString("hex");
const job = { pending: true, id, to, html, text, subject };
const sender = readFileSync(new URL("../tools/owl-confirmations/Code.gs", import.meta.url), "utf8");

test("signup normalizes one mailbox and rejects extra recipients, line breaks and bots", async () => {
  for (const bad of ["a,b@example.org", "x;y@example.org", "x@example.com,b@b.co", "x@a..org",
    "x\r\nbcc:y@z.com", "<x>@example.com", "..x@foo.com", "x@x-.com", "q@company", "a".repeat(65)+"@a.net"]) {
    assert.equal(singleMailbox(bad), false);
  }
  const saved = [];
  for (const [email, company, expected] of [[" TEST+one@Example.org ", "", 200], [to, "bot", 400], ["x;a@x.com", "", 400]]) {
    const response = await register(new Request(base, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, company }),
    }), email => saved.push(email));
    assert.equal(response.status, expected);
  }
  assert.deepEqual(saved, [to]);
});

test("worker fails closed and limits queue calls to fixed operations", async () => {
  const request = (token, action = "claim", receipt = "") => new Request(base+"/confirmations", {
    method: "POST", headers: { authorization: "Bearer "+token, "x-owl-action": action, "x-owl-receipt": receipt },
  });
  const calls = [];
  const db = async (path, body) => { calls.push([path, body]); return Response.json({ id, to }); };
  delete process.env.OWL_MAILER_SHA256;
  assert.equal((await handleMail(request(key), db)).status, 401);
  process.env.OWL_MAILER_SHA256 = createHash("sha256").update(key).digest("hex");
  assert.equal((await handleMail(request("0".repeat(64)), db)).status, 401);
  assert.equal((await handleMail(request(key,"send"), db)).status, 400);
  assert.equal((await handleMail(request(key,"finish","bad"), db)).status, 400);
  assert.deepEqual(calls, []);
  const response = await handleMail(request(key), db);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await response.json(), job);
  assert.equal((await handleMail(request(key,"finish",id), db)).status, 200);
  assert.deepEqual(calls, [["rpc/owl_claim_confirmation",{}], ["rpc/owl_finish_confirmation",{receipt:id}]]);
  assert.deepEqual(await (await handleMail(request(key), async () => Response.json(null))).json(), { pending:false });
  assert.equal((await handleMail(request(key), async () => Response.json({ id, to:"a,b@x.com" }))).status, 422);
  assert.equal((await handleMail(request(key), async () => { throw Error("unavailable"); })).status, 503);
  delete process.env.OWL_MAILER_SHA256;
});

function simulate() {
  const props = new Map([["mailKey", key]]);
  const state = { mail: [], requests: [], pending: true, failReceipt: false, failSend: false, quota: 10, locked: false };
  const ctx = vm.createContext({
    LockService: { getScriptLock: () => ({ tryLock: () => !state.locked, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: name => props.get(name), setProperty: (k,v) => props.set(k,v), deleteProperty: k => props.delete(k),
    }) },
    MailApp: { getRemainingDailyQuota: () => state.quota, sendEmail(mail) {
      if (state.failSend) throw Error("SMTP temporary failure");
      state.mail.push(mail);
    } },
    UrlFetchApp: { fetch(url, opts) {
      assert.equal(url, base+"/confirmations");
      assert.equal(opts.headers.Authorization, "Bearer "+key);
      assert.equal(opts.followRedirects, false);
      const action = opts.headers["X-Owl-Action"];
      state.requests.push(action);
      if (action === "finish") {
        assert.equal(opts.headers["X-Owl-Receipt"], id);
        if (state.failReceipt) throw Error("network");
        state.pending = false;
      }
      return { getResponseCode: () => 200, getContentText: () => JSON.stringify(
        action === "finish" ? {finished:true} : state.pending ? job : {pending:false}) };
    } },
  });
  vm.runInContext(sender, ctx);
  state.deliver = () => ctx.deliver();
  return state;
}

test("a lost acknowledgement is retried before claiming more work without re-sending", () => {
  const s = simulate();
  s.failReceipt = true;
  assert.throws(s.deliver, /network/);
  s.failReceipt = false;
  s.deliver();
  assert.deepEqual(s.requests, ["claim","finish","finish","claim"]);
  assert.equal(s.mail.length, 1);
  assert.equal(s.mail[0].name, "Rest of the Owl");
  assert.equal(s.mail[0].replyTo, "sam@fablefury.com");
  assert.equal(s.mail[0].to, to);
  for (const body of [s.mail[0].htmlBody, s.mail[0].body]) {
    assert.match(body, /doesn’t guarantee a spot/);
    assert.match(body, /https:\/\/www.brht.ai\/restoftheowl#fighters/);
  }
});

test("quota, overlapping runs and failed sends do not mark a message sent", () => {
  const s = simulate();
  s.quota = 0;
  s.deliver();
  s.quota = 10;
  s.locked = true;
  s.deliver();
  assert.deepEqual(s.requests, []);
  s.locked = false;
  s.failSend = true;
  assert.throws(s.deliver, /retry/);
  assert.deepEqual(s.requests, ["claim"]);
  s.failSend = false;
  s.deliver();
  assert.equal(s.mail.length, 1);
  assert.equal(s.pending, false);
});
