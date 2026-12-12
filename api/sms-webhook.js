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
  const expected = process.env.SMS_WEBHOOK_SECRET || "";
  if (!expected) return false;
  const given =
    req.headers["x-api-key"] ||
    (String(req.headers.authorization || "").replace(/^Bearer\s+/i, "") || "") ||
    (body && (body.key || body.secret || body.apiKey)) ||
    "";
  const a = Buffer.from(String(given));
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function readBody(req) {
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

export function extractFields(raw, contentType) {
  const text = String(raw || "").trim();
  if (!text) return {};
  if (text.startsWith("{")) {
    try {
      const j = JSON.parse(text);
      let sender = j.sender ?? j.from ?? j.address ?? j.number ?? "";
      let message = j.message ?? j.content ?? j.body ?? j.text ?? j.sms ?? "";
      // Unknown template (any forwarder app): scan every string value —
      // the SMS text is the one mentioning a TrxID, the sender is the one
      // naming bKash/Nagad/16216.
      if (!message || !sender) {
        const values = [];
        (function walk(v) {
          if (typeof v === "string") values.push(v);
          else if (v && typeof v === "object") Object.values(v).forEach(walk);
        })(j);
        if (!message) message = values.find(v => /trx\s*id|txn\s*id/i.test(v)) || "";
        if (!sender) sender = values.find(v => /^(bkash|nagad|16216|rocket)$/i.test(v.trim())) || "";
      }
      return { sender, message, key: j.key ?? j.secret ?? j.apiKey ?? "" };
    } catch (_) { /* fall through to plain text */ }
  }
  if ((contentType || "").includes("application/x-www-form-urlencoded") || /^[a-zA-Z_]+=[^&]*(&|$)/.test(text)) {
    const p = new URLSearchParams(text);
    if (p.has("message") || p.has("content") || p.has("sender") || p.has("from")) {
      return {
        sender: p.get("sender") || p.get("from") || p.get("address") || "",
        message: p.get("message") || p.get("content") || p.get("body") || p.get("text") || "",
        key: p.get("key") || p.get("secret") || "",
      };
    }
  }
  return { sender: "", message: text, key: "" };
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      service: "dcucore-sms-webhook",
      configured: isConfigured() && Boolean(process.env.SMS_WEBHOOK_SECRET),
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
  if (!secretOk(req, fields)) {
    return res.status(401).json({ ok: false, error: "unauthorized" });
  }

  const parsed = parseSms(fields.sender, fields.message);
  if (parsed.error) {
    // 200 so the phone app does not retry forever; reason is for debugging.
    console.warn("[sms-webhook] unparsed:", parsed.error, "sender:", String(fields.sender || "").slice(0, 40));
    return res.status(200).json({ ok: false, parsed: false, reason: parsed.error });
  }

  try {
    const db = new Firestore();
    const r = await recordSms(db, parsed);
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
