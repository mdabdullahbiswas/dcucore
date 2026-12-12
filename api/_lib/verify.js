// verify.js — donation auto-verification matching.
// A donation is approved only when a verified SMS exists with the SAME
// TrxID (looked up by SHA-256 hash, same as the public form), the SAME
// amount and the SAME method. Works in both orders:
//   SMS first, form later  -> verify-donation approves on submit
//   form first, SMS later  -> sms-webhook approves when the SMS arrives

import { sha256Hex } from "./sms.js";

// Same leaderboard key as support-admin.js so totals merge into one row.
export function boardKey(name, anonymous, code) {
  if (anonymous || !name) return "anon_" + code;
  return "n_" + String(name).trim().toLowerCase().replace(/[\/\s]+/g, "_").slice(0, 100);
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
  return db.transact(async tx => {
    const request = await tx.get("support_requests/" + code);
    if (!request) return { status: "not_found", action: "not_found" };
    if (request.status !== "pending") {
      return { status: request.status, action: request.status === "approved" ? "already_approved" : "cancelled" };
    }
    const priv = await tx.get("support_private/" + code);
    const sms = priv && priv.trxHash ? await tx.get("verified_sms/" + priv.trxHash) : null;
    const d = decide({ ...request, code }, priv, sms);
    if (d.action !== "approve") return { status: "pending", action: d.action };

    const now = new Date();
    tx.set("support_requests/" + code, {
      status: "approved",
      verifiedBy: "sms",
      decidedAt: now,
    });
    tx.set("verified_sms/" + priv.trxHash, { matchedCode: code, matchedAt: now });

    const anonymous = priv.anonymous === true;
    const name = anonymous ? null : (String(priv.name || "").trim() || null);
    const key = boardKey(name, anonymous, code);
    const board = await tx.get("support_leaderboard/" + key);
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
  const index = await db.get("trx_index/" + trxHash);
  let result = { status: "waiting_form", action: "waiting_form" };
  if (index && index.code) {
    result = await tryApprove(db, index.code);
  }
  return { created, duplicate: !created, code: index ? index.code || null : null, ...result };
}
