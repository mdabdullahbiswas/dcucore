// POST /api/sms-webhook — receives forwarded bKash/Nagad/Rocket SMS from
// Rajon's phone (SMS Forwarder / MacroDroid) and auto-verifies donations.
//
// Auth: header  x-api-key: <SMS_WEBHOOK_SECRET>   (or Authorization: Bearer,
// or a "key" field in the body for apps that cannot set headers).
// Body: JSON / form / plain text. Field names accepted:
//   sender | from | address      message | content | body | text | sms
// GET returns a health check (no secrets, no data).

import { timingSafeEqual } from "node:crypto";
import { parseSms } from "./_lib/sms.js";
import { Firestore, isConfigured } from "./_lib/firestore.js";
import { recordSms } from "./_lib/verify.js";

function secretOk(req, body) {
  const expected = String(process.env.SMS_WEBHOOK_SECRET || "").trim();
  if (!expected) return false;
  const given =
    req.headers["x-api-key"] ||
    (String(req.headers.authorization || "").replace(/^Bearer\s+/i, "") || "") ||
    (body && (body.key || body.secret || body.apiKey)) ||
    "";
  const a = Buffer.from(String(given).trim());
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function readBody(req) {
  // Vercel may already have parsed the body (req.body) and consumed the stream.
  if (req.body !== undefined && req.body !== null && req.body !== "") {
    return Promise.resolve(typeof req.body === "string" ? req.body : JSON.stringify(req.body));
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", c => {
      size += c.length;
      if (size > 64 * 1024) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function fieldsFromObject(j) {
  if (!j || typeof j !== "object") return null;
  let sender = j.sender ?? j.from ?? j.address ?? j.number ?? "";
  let message = j.message ?? j.content ?? j.body ?? j.text ?? j.sms ?? "";
  if (!message || !sender) {
    const values = [];
    (function walk(v) {
      if (typeof v === "string") values.push(v);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    })(j);
    if (!message) message = values.find(v => /trx\s*id|txn\s*id/i.test(v)) || "";
    if (!sender) sender = values.find(v => /^(bkash|nagad|16216|rocket)$/i.test(v.trim())) || "";
  }
  return {
    sender: String(sender || "").trim(),
    message: String(message || "").trim(),
    key: String(j.key ?? j.secret ?? j.apiKey ?? "").trim(),
  };
}

export function extractFields(raw, contentType) {
  let text = String(raw || "").trim();
  if (!text) return { sender: "", message: "", key: "" };
  // SmsForwarder may URL-encode the whole JSON params string, or send it as
  // a form value. Decode repeatedly until it looks like JSON / plain SMS.
  for (let i = 0; i < 3; i++) {
    if (text.startsWith("{")) break;
    if (!/%[0-9a-f]{2}/i.test(text) && !text.includes("+")) break;
    try {
      const decoded = decodeURIComponent(text.replace(/\+/g, " ")).trim();
      if (decoded === text) break;
      text = decoded;
    } catch (_) { break; }
  }
  if (text.startsWith("{")) {
    try {
      const f = fieldsFromObject(JSON.parse(text));
      if (f) return f;
    } catch (_) { /* fall through */ }
  }
  if ((contentType || "").includes("application/x-www-form-urlencoded") || /^[a-zA-Z_]+=[^&]*(&|$)/.test(text)) {
    const p = new URLSearchParams(text);
    // Whole JSON in one form value, e.g. params={"sender":...}
    for (const v of p.values()) {
      const t = String(v || "").trim();
      if (t.startsWith("{")) {
        try { const f = fieldsFromObject(JSON.parse(t)); if (f && (f.message || f.sender)) return f; } catch (_) {}
      }
    }
    if (p.has("message") || p.has("content") || p.has("sender") || p.has("from")) {
      return {
        sender: (p.get("sender") || p.get("from") || p.get("address") || "").trim(),
        message: (p.get("message") || p.get("content") || p.get("body") || p.get("text") || "").trim(),
        key: (p.get("key") || p.get("secret") || "").trim(),
      };
    }
    // Single unnamed form value containing the SMS text.
    const vals = [...p.values()].map(v => String(v || "").trim()).filter(Boolean);
    const smsVal = vals.find(v => /trx\s*id|txn\s*id/i.test(v));
    if (smsVal) return { sender: "", message: smsVal, key: "" };
  }
  return { sender: "", message: text, key: "" };
}

async function debugLog(db, data) {
  try { await db.set("sms_webhook_debug/latest", { result: null, reason: null, method: null, amount: null, trxId: null, status: null, action: null, duplicate: null, sender: null, hasMessage: null, messageLength: null, ...data, at: new Date() }); } catch (_) {}
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET") {
    // Sanitised last-attempt info so a stuck setup can be diagnosed without
    // admin access. Never includes the secret, TrxID, sender number or SMS.
    let lastAttempt = null;
    if (isConfigured()) {
      try {
        const d = await new Firestore().get("sms_webhook_debug/latest");
        if (d) lastAttempt = {
          result: d.result || null, reason: d.reason || null,
          method: d.method || null, amount: d.amount ?? null,
          action: d.action || null, status: d.status || null,
          hasMessage: d.hasMessage ?? null,
          messageLength: d.messageLength ?? null,
          senderKind: /bkash/i.test(d.sender || "") ? "bkash"
            : /nagad/i.test(d.sender || "") ? "nagad"
            : /16216|rocket/i.test(d.sender || "") ? "rocket"
            : d.sender ? "other" : null,
          at: d.at ? new Date(d.at).toISOString() : null,
        };
      } catch (_) {}
    }
    return res.status(200).json({
      ok: true,
      service: "dcucore-sms-webhook",
      configured: isConfigured() && Boolean(process.env.SMS_WEBHOOK_SECRET),
      lastAttempt,
    });
  }
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });

  let fields;
  try {
    fields = extractFields(await readBody(req), req.headers["content-type"]);
  } catch (_) {
    return res.status(400).json({ ok: false, error: "bad_body" });
  }

  if (!process.env.SMS_WEBHOOK_SECRET || !isConfigured()) {
    return res.status(503).json({ ok: false, error: "not_configured" });
  }
  const db = new Firestore();
  if (!secretOk(req, fields)) {
    await debugLog(db, { result: "unauthorized", sender: String(fields.sender || "").slice(0, 40), hasMessage: Boolean(fields.message) });
    return res.status(401).json({ ok: false, error: "unauthorized" });
  }

  const parsed = parseSms(fields.sender, fields.message);
  if (parsed.error) {
    // Non-200 so the phone app log shows the failure instead of a false
    // success tick (this masked the 2026-12-12 test failure).
    console.warn("[sms-webhook] unparsed:", parsed.error, "sender:", String(fields.sender || "").slice(0, 40));
    await debugLog(db, { result: "unparsed", reason: parsed.error, sender: String(fields.sender || "").slice(0, 40), messageLength: String(fields.message || "").length });
    return res.status(422).json({ ok: false, parsed: false, reason: parsed.error });
  }

  try {
    const r = await recordSms(db, parsed);
    await debugLog(db, { result: "recorded", method: parsed.method, amount: parsed.amount, trxId: parsed.trxId, status: r.status, action: r.action, duplicate: r.duplicate });
    return res.status(200).json({
      ok: true,
      parsed: true,
      method: parsed.method,
      amount: parsed.amount,
      duplicate: r.duplicate,
      status: r.status,
      action: r.action,
    });
  } catch (e) {
    console.error("[sms-webhook] failed:", e && e.message);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
