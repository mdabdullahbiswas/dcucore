// verify.js — donation auto-verification matching.
// A donation is approved only when a verified SMS exists with the SAME
// TrxID (looked up by SHA-256 hash, same as the public form), the SAME
// amount and the SAME method. Works in both orders:
//   SMS first, form later  -> verify-donation approves on submit
//   form first, SMS later  -> sms-webhook approves when the SMS arrives

import { createHash } from "node:crypto";
import { sha256Hex } from "./sms.js";

const hashOf = s => createHash("sha256").update(String(s), "utf8").digest("hex");

// O and 0 look identical in many fonts; a donor typing the TrxID by hand
// often swaps them (2026-12-12 test: DLC7Q1OSRL). Try every O<->0 variant
// of the typed TrxID when looking for the SMS / form record. Amount and
// method must still match exactly, so this cannot approve a wrong payment.
export function trxVariants(trxId) {
  const s = String(trxId || "").trim().toUpperCase();
  if (!s) return [];
  const pos = [...s].map((c, i) => (c === "O" || c === "0") ? i : -1).filter(i => i >= 0);
  if (pos.length > 6) return [s];
  const out = new Set([s]);
  for (let mask = 1; mask < (1 << pos.length); mask++) {
    const a = [...s];
    pos.forEach((p, j) => { if (mask & (1 << j)) a[p] = a[p] === "O" ? "0" : "O"; });
    out.add(a.join(""));
  }
  return [...out];
}

// Same leaderboard key as support-admin.js so totals merge into one row.
// Same name + same mobile (hashed, from the payment SMS) = one row whose
// total keeps adding up; same name from a different mobile stays separate.
export function boardKey(name, anonymous, code, mobileHash) {
  if (anonymous || !name) return "anon_" + code;
  const base = "n_" + String(name).trim().toLowerCase().replace(/[\/\s]+/g, "_").slice(0, 80);
  return mobileHash ? base + "_" + String(mobileHash).slice(0, 16) : base;
}

export function mobileHashOf(mobile) {
  if (!mobile) return null;
  return hashOf("dcucore-donor:" + String(mobile).replace(/\D/g, ""));
}

// Pure decision, unit-tested: given the three records, should we approve?
export function decide(request, priv, sms) {
  if (!request) return { action: "not_found" };
  if (request.status === "approved") return { action: "already_approved" };
  if (request.status === "cancelled") return { action: "cancelled" };
  if (!priv || !priv.trxHash) return { action: "no_private_record" };
  if (!sms) return { action: "waiting_sms" };
  if (sms.matchedCode && sms.matchedCode !== request.code) return { action: "trx_already_used" };
  if (String(sms.method) !== String(request.method)) return { action: "method_mismatch" };
  if (Number(sms.amount) !== Number(request.amount)) return { action: "amount_mismatch" };
  return { action: "approve" };
}

// Try to approve one donation by tracking code. Returns { status, action }.
export async function tryApprove(db, code) {
  // Fast path (tracking lookups): one plain read, no transaction
  // begin/rollback round-trips when nothing can change.
  if (db.get) {
    const existing = await db.get("support_requests/" + code);
    if (!existing) return { status: "not_found", action: "not_found" };
    if (existing.status !== "pending") {
      return { status: existing.status, action: existing.status === "approved" ? "already_approved" : "cancelled" };
    }
  }
  return db.transact(async tx => {
    const request = await tx.get("support_requests/" + code);
    if (!request) return { status: "not_found", action: "not_found" };
    if (request.status !== "pending") {
      return { status: request.status, action: request.status === "approved" ? "already_approved" : "cancelled" };
    }
    const priv = await tx.get("support_private/" + code);
    let sms = null, smsHash = priv && priv.trxHash;
    if (priv && priv.trxHash) {
      sms = await tx.get("verified_sms/" + priv.trxHash);
      if (!sms && priv.trxId) {
        for (const v of trxVariants(priv.trxId)) {
          const h = hashOf(v);
          if (h === priv.trxHash) continue;
          sms = await tx.get("verified_sms/" + h);
          if (sms) { smsHash = h; break; }
        }
      }
    }
    const d = decide({ ...request, code }, priv, sms);
    if (d.action !== "approve") return { status: "pending", action: d.action };

    const now = new Date();
    tx.set("support_requests/" + code, {
      status: "approved",
      verifiedBy: "sms",
      decidedAt: now,
    });
    tx.set("verified_sms/" + smsHash, { matchedCode: code, matchedAt: now });

    const anonymous = priv.anonymous === true;
    const name = anonymous ? null : (String(priv.name || "").trim() || null);
    const mobileHash = sms.donorMobileHash || priv.donorMobileHash || null;
    const key = boardKey(name, anonymous, code, mobileHash);
    let board = await tx.get("support_leaderboard/" + key);
    if (!board && mobileHash && name) {
      // Carry over a legacy name-only row so the previous total is kept.
      const legacyKey = boardKey(name, anonymous, code);
      const legacy = await tx.get("support_leaderboard/" + legacyKey);
      if (legacy) {
        board = legacy;
        if (tx.delete) tx.delete("support_leaderboard/" + legacyKey);
        else tx.set("support_leaderboard/" + legacyKey, { total: 0, hidden: true, updatedAt: now });
      }
    }
    if (mobileHash) tx.set("support_private/" + code, { donorMobileHash: mobileHash });
    tx.set("support_leaderboard/" + key, {
      name,
      anonymous,
      total: (Number(board && board.total) || 0) + Number(request.amount),
      hidden: board ? board.hidden === true : false,
      updatedAt: now,
    });
    return { status: "approved", action: "approve" };
  });
}

// Record an incoming verified SMS, then approve the matching pending
// donation if the form was already submitted. Idempotent: the same SMS
// delivered twice creates one record and approves at most once.
export async function recordSms(db, parsed) {
  const trxHash = await sha256Hex(parsed.trxId);
  const created = await db.create("verified_sms/" + trxHash, {
    trxId: parsed.trxId,
    trxHash,
    amount: parsed.amount,
    method: parsed.method,
    sender: parsed.sender,
    donorMobileHash: mobileHashOf(parsed.donorMobile),
    receivedAt: new Date(),
    matchedCode: null,
  });
  if (!created && db.set) {
    // Re-delivery: refresh amount/method in case an earlier parse was wrong,
    // unless this TrxID already approved a donation.
    const existing = await db.get("verified_sms/" + trxHash);
    if (existing && !existing.matchedCode &&
        (Number(existing.amount) !== Number(parsed.amount) || existing.method !== parsed.method)) {
      await db.set("verified_sms/" + trxHash, { amount: parsed.amount, method: parsed.method, sender: parsed.sender });
    }
  }
  let index = await db.get("trx_index/" + trxHash);
  if (!index || !index.code) {
    // Donor may have typed O for 0 (or vice versa) in the form.
    for (const v of trxVariants(parsed.trxId)) {
      const h = hashOf(v);
      if (h === trxHash) continue;
      index = await db.get("trx_index/" + h);
      if (index && index.code) break;
    }
  }
  let result = { status: "waiting_form", action: "waiting_form" };
  if (index && index.code) {
    result = await tryApprove(db, index.code);
  }
  return { created, duplicate: !created, code: index ? index.code || null : null, ...result };
}

// Leaderboard rank for one donation's donor (same name+mobile row).
// Returns { rank, total } or null when not approved / hidden / unknown.
export async function donorRank(db, code, knownApproved = false) {
  // Private record + leaderboard in parallel; skip re-reading the
  // request when the caller already knows it is approved.
  const [request, priv, rowsAll] = await Promise.all([
    knownApproved ? Promise.resolve({ status: "approved" }) : db.get("support_requests/" + code),
    db.get("support_private/" + code),
    db.list("support_leaderboard"),
  ]);
  if (!request || request.status !== "approved") return null;
  if (!priv) return null;
  const anonymous = priv.anonymous === true;
  const name = anonymous ? null : (String(priv.name || "").trim() || null);
  const key = boardKey(name, anonymous, code, priv.donorMobileHash || null);
  const rows = rowsAll
    .filter(r => r.hidden !== true && Number(r.total) > 0)
    .sort((a, b) => Number(b.total) - Number(a.total));
  const i = rows.findIndex(r => r.id === key);
  if (i < 0) return null;
  return { rank: i + 1, total: Number(rows[i].total) };
}

// One-round-trip tracking lookup: request + private record (batchGet)
// and the leaderboard list are fetched in parallel. Only a pending
// donation falls back to the transactional tryApprove path.
export async function verifyDonation(db, code) {
  if (db.batchGet) {
    const [docs, rowsAll] = await Promise.all([
      db.batchGet(["support_requests/" + code, "support_private/" + code]),
      db.list("support_leaderboard").catch(() => []),
    ]);
    const request = docs["support_requests/" + code];
    if (!request) return { status: "not_found", action: "not_found", rank: null, total: null };
    if (request.status === "approved") {
      const priv = docs["support_private/" + code];
      let rank = null, total = null;
      if (priv) {
        const anonymous = priv.anonymous === true;
        const name = anonymous ? null : (String(priv.name || "").trim() || null);
        const key = boardKey(name, anonymous, code, priv.donorMobileHash || null);
        const rows = rowsAll.filter(r => r.hidden !== true && Number(r.total) > 0)
          .sort((a, b) => Number(b.total) - Number(a.total));
        const i = rows.findIndex(r => r.id === key);
        if (i >= 0) { rank = i + 1; total = Number(rows[i].total); }
      }
      return { status: "approved", action: "already_approved", rank, total };
    }
    if (request.status !== "pending") {
      return { status: request.status, action: "cancelled", rank: null, total: null };
    }
  }
  const r = await tryApprove(db, code);
  let rank = null, total = null;
  if (r.status === "approved") {
    try { const d = await donorRank(db, code, true); if (d) { rank = d.rank; total = d.total; } } catch (_) {}
  }
  return { ...r, rank, total };
}
