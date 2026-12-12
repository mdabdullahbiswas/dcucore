// POST /api/verify-donation { code } — called by support.html right after
// the form is submitted (and when a pending status is checked). If the SMS
// already arrived, the donation is approved instantly. Safe to call
// publicly: approval still requires a matching verified SMS record with the
// same TrxID, amount and method; the code alone approves nothing.

import { Firestore, isConfigured } from "./_lib/firestore.js";
import { tryApprove, donorRank } from "./_lib/verify.js";

const CODE_RE = /^DCU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", c => {
      size += c.length;
      if (size > 16 * 1024) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });
  if (!isConfigured()) return res.status(503).json({ ok: false, error: "not_configured" });

  let code = "";
  try {
    const j = JSON.parse((await readBody(req)) || "{}");
    code = String(j.code || "").trim().toUpperCase();
  } catch (_) {
    return res.status(400).json({ ok: false, error: "bad_body" });
  }
  if (!CODE_RE.test(code)) return res.status(400).json({ ok: false, error: "bad_code" });

  try {
    const db = new Firestore();
    const r = await tryApprove(db, code);
    let rank = null, total = null;
    if (r.status === "approved") {
      try { const d = await donorRank(db, code, true); if (d) { rank = d.rank; total = d.total; } } catch (_) {}
    }
    return res.status(200).json({ ok: true, status: r.status, action: r.action, rank, total });
  } catch (e) {
    console.error("[verify-donation] failed:", e && e.message);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
