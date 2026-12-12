// sms.js — bKash / Nagad / Rocket "money received" SMS parser (pure, no deps).
// Returns { method, amount, trxId, sender } or { error } — never throws.

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

function normalize(text) {
  return String(text || "")
    .replace(/[০-৯]/g, d => String(BN_DIGITS.indexOf(d)))
    .replace(/ /g, " ")
    .trim();
}

function methodFromSender(sender) {
  const s = sender.toLowerCase().replace(/[\s_-]/g, "");
  if (s.includes("bkash")) return "bkash";
  if (s.includes("nagad")) return "nagad";
  if (s.includes("16216") || s.includes("rocket") || s.includes("dbbl")) return "rocket";
  return null;
}

function methodFromMessage(msg) {
  const m = msg.toLowerCase();
  if (m.includes("bkash")) return "bkash";
  if (m.includes("nagad")) return "nagad";
  if (m.includes("rocket") || m.includes("16216")) return "rocket";
  return null;
}

// Outgoing-money messages must never verify a donation.
const OUTGOING = [
  /you have sent/i,
  /send money (?:successful|to)/i,
  /payment (?:of|successful)/i,
  /cash ?out/i,
  /withdraw/i,
  /recharge/i,
  /bill payment/i,
  /money sent/i,
  /sent tk/i,
];

const RECEIVED = /(received|money received|cash[ -]?in|credited|জমা হয়েছে|পেয়েছেন)/i;

function parseAmount(msg) {
  // Prefer the amount attached to the "received" wording; fall back to the
  // first Tk amount that is not a fee/balance figure.
  const patterns = [
    /received\s*(?:tk|bdt|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /amount\s*[:=]?\s*(?:tk|bdt|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /cash[ -]?in\s*(?:tk|bdt|৳)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /(?:tk|bdt|৳)\s*([\d,]+(?:\.\d{1,2})?)\s*(?:received|credited)/i,
  ];
  for (const re of patterns) {
    const m = msg.match(re);
    if (m) {
      const n = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  // Generic: first Tk figure whose preceding words are not fee/balance/charge.
  const re = /(?:tk|bdt|৳)\s*([\d,]+(?:\.\d{1,2})?)/gi;
  let m;
  while ((m = re.exec(msg)) !== null) {
    const before = msg.slice(Math.max(0, m.index - 24), m.index).toLowerCase();
    if (/(fee|balance|charge|bal)\s*[:=]?\s*$/.test(before)) continue;
    const n = Number(m[1].replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

function parseTrxId(msg) {
  const patterns = [
    /trx\s*id\s*[:=]?\s*([A-Za-z0-9]{6,30})/i,
    /txn\s*id\s*[:=]?\s*([A-Za-z0-9]{6,30})/i,
    /transaction\s*id\s*[:=]?\s*([A-Za-z0-9]{6,30})/i,
    /trxid\s*[:=]?\s*([A-Za-z0-9]{6,30})/i,
  ];
  for (const re of patterns) {
    const m = msg.match(re);
    if (m) return m[1].toUpperCase();
  }
  return null;
}

// Donor mobile inside the message ("received Tk 10.00 from 017...").
// Returned only so the caller can hash it for leaderboard merging;
// the raw number is never stored.
function parseDonorMobile(msg) {
  const m = msg.match(/(?:from|sender|a\/c|account)\s*[:=]?\s*(?:\+?880|0)?(1[3-9]\d{8})\b/i)
    || msg.match(/\b(?:\+?880|0)(1[3-9]\d{8})\b/);
  return m ? "0" + m[1] : null;
}

export function parseSms(rawSender, rawMessage) {
  const sender = normalize(rawSender);
  const message = normalize(rawMessage);
  if (!message) return { error: "empty_message" };

  const method = methodFromSender(sender) || methodFromMessage(message);
  if (!method) return { error: "unknown_sender" };

  if (/you have sent|money sent|sent tk/i.test(message)) return { error: "outgoing" };
  if (!RECEIVED.test(message)) {
    return { error: OUTGOING.some(re => re.test(message)) ? "outgoing" : "not_received" };
  }

  const amount = parseAmount(message);
  if (amount === null) return { error: "amount_not_found" };

  const trxId = parseTrxId(message);
  if (!trxId) return { error: "trxid_not_found" };

  return { method, amount, trxId, sender: sender || method, donorMobile: parseDonorMobile(message) };
}

export async function sha256Hex(text) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(String(text), "utf8").digest("hex");
}
