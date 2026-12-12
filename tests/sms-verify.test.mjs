// Run: node tests/sms-verify.test.mjs
import assert from "node:assert";
import { parseSms, sha256Hex } from "../api/_lib/sms.js";
import { decide, tryApprove, recordSms, boardKey, trxVariants, mobileHashOf, donorRank } from "../api/_lib/verify.js";
import { extractFields } from "../api/sms-webhook.js";
import { encodeValue, decodeValue } from "../api/_lib/firestore.js";

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const ta = async (name, fn) => { await fn(); passed++; console.log("ok -", name); };

/* ---------- parser: real-world formats ---------- */
t("bkash received", () => {
  const r = parseSms("bKash", "You have received Tk 100.00 from 01712345678. Fee Tk 0.00. Balance Tk 1,250.50. TrxID BKA123XYZ9 at 12/12/2026 13:30");
  assert.deepEqual([r.method, r.amount, r.trxId], ["bkash", 100, "BKA123XYZ9"]);
});
t("bkash received with comma amount", () => {
  const r = parseSms("bKash", "You have received Tk 1,500.00 from 01812345678. Fee Tk 0.00. Balance Tk 2,000.00. TrxID CDE456FGH7 at 12/12/2026 13:30");
  assert.equal(r.amount, 1500);
});
t("bkash cash in from agent", () => {
  const r = parseSms("bKash", "Cash In Tk 200.00 from Agent 01712345678 successful. Fee Tk 0.00. Balance Tk 300.00. TrxID XYZ987ABC1 at 12/12/2026 13:30");
  assert.deepEqual([r.method, r.amount, r.trxId], ["bkash", 200, "XYZ987ABC1"]);
});
t("nagad money received", () => {
  const r = parseSms("NAGAD", "Money Received. Amount: Tk 100.00 Sender: 01712345678 Ref: donation TxnID: 72A1B2C3 Date: 12/12/2026 13:30");
  assert.deepEqual([r.method, r.amount, r.trxId], ["nagad", 100, "72A1B2C3"]);
});
t("rocket received", () => {
  const r = parseSms("16216", "Tk100.00 received from A/C:01712345678 Fee:Tk0.00, Your A/C Balance:Tk500.00 TxnId:1234567890 Date:12-DEC-26 1:30PM");
  assert.deepEqual([r.method, r.amount, r.trxId], ["rocket", 100, "1234567890"]);
});
t("rocket variant with spaces", () => {
  const r = parseSms("16216", "Tk 250.00 received from 01712345678. Fee Tk 0.00. Balance Tk 750.00. TxnId: 9876543210");
  assert.deepEqual([r.method, r.amount, r.trxId], ["rocket", 250, "9876543210"]);
});
t("bengali digits normalized", () => {
  const r = parseSms("bKash", "You have received Tk ১০০.০০ from 01712345678. TrxID BKA123XYZ9");
  assert.equal(r.amount, 100);
});
t("sender missing but brand in message", () => {
  const r = parseSms("", "bKash: You have received Tk 50.00 from 01712345678. TrxID AAA111BBB2");
  assert.deepEqual([r.method, r.amount], ["bkash", 50]);
});

/* ---------- parser: rejections ---------- */
t("outgoing send money rejected", () => {
  assert.equal(parseSms("bKash", "You have sent Tk 100.00 to 01712345678. Fee Tk 5.00. Balance Tk 900.00. TrxID BKA123XYZ9").error, "outgoing");
});
t("payment rejected", () => {
  assert.ok(parseSms("bKash", "Payment of Tk 100.00 to Merchant successful. TrxID BKA123XYZ9").error);
});
t("cash out rejected", () => {
  assert.ok(parseSms("NAGAD", "Cash Out Successful. Amount: Tk 100.00 TxnID: 72A1B2C3").error);
});
t("personal sms rejected", () => {
  assert.equal(parseSms("01712345678", "Bondhu taka pathaisi, TrxID BKA123XYZ9 amount 100").error, "unknown_sender");
});
t("otp rejected", () => {
  assert.ok(parseSms("bKash", "Your bKash verification code is 123456. Do not share it.").error);
});
t("no trxid rejected", () => {
  assert.equal(parseSms("bKash", "You have received Tk 100.00 from 01712345678.").error, "trxid_not_found");
});
t("empty rejected", () => assert.equal(parseSms("bKash", "").error, "empty_message"));

/* ---------- decide ---------- */
t("decide matrix", () => {
  const req = { code: "DCU-ABCD-EFGH", status: "pending", amount: 100, method: "bkash" };
  const priv = { trxHash: "h" };
  assert.equal(decide(req, priv, null).action, "waiting_sms");
  assert.equal(decide(req, priv, { amount: 100, method: "bkash", matchedCode: null }).action, "approve");
  assert.equal(decide(req, priv, { amount: 50, method: "bkash" }).action, "amount_mismatch");
  assert.equal(decide(req, priv, { amount: 100, method: "nagad" }).action, "method_mismatch");
  assert.equal(decide(req, priv, { amount: 100, method: "bkash", matchedCode: "DCU-XXXX-YYYY" }).action, "trx_already_used");
  assert.equal(decide({ ...req, status: "approved" }, priv, null).action, "already_approved");
  assert.equal(decide({ ...req, status: "cancelled" }, priv, null).action, "cancelled");
});

/* ---------- fake firestore with same interface ---------- */
class FakeDb {
  constructor() { this.docs = new Map(); }
  async get(path) { return this.docs.has(path) ? structuredClone(this.docs.get(path)) : null; }
  async list(col) { return [...this.docs].filter(([p]) => p.startsWith(col + "/")).map(([p, d]) => ({ id: p.slice(col.length + 1), ...structuredClone(d) })); }
  async create(path, data) {
    if (this.docs.has(path)) return false;
    this.docs.set(path, structuredClone(data)); return true;
  }
  async set(path, data) {
    this.docs.set(path, { ...(this.docs.get(path) || {}), ...structuredClone(data) });
    return true;
  }
  async transact(fn) {
    const writes = [];
    const tx = {
      get: p => this.get(p),
      set: (p, d) => writes.push([p, d]),
      create: (p, d) => writes.push([p, d]),
      delete: p => writes.push([p, null]),
    };
    const r = await fn(tx);
    for (const [p, d] of writes) { if (d === null) this.docs.delete(p); else this.docs.set(p, { ...(this.docs.get(p) || {}), ...structuredClone(d) }); }
    return r;
  }
}

async function seedForm(db, { code = "DCU-ABCD-EFGH", amount = 100, method = "bkash", trxId = "BKA123XYZ9", name = "Rahim", anonymous = false } = {}) {
  const trxHash = await sha256Hex(trxId);
  db.docs.set("support_requests/" + code, { code, status: "pending", amount, method });
  db.docs.set("support_private/" + code, { code, name, anonymous, trxId, trxHash });
  db.docs.set("trx_index/" + trxHash, { code });
  return trxHash;
}

await ta("form first, SMS later -> approved + leaderboard", async () => {
  const db = new FakeDb(); await seedForm(db);
  const r = await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  assert.equal(r.status, "approved");
  assert.equal(db.docs.get("support_requests/DCU-ABCD-EFGH").verifiedBy, "sms");
  assert.equal(db.docs.get("support_leaderboard/" + boardKey("Rahim", false, "x")).total, 100);
});
await ta("SMS first, form later -> approved on verify", async () => {
  const db = new FakeDb();
  const r1 = await recordSms(db, { method: "nagad", amount: 200, trxId: "72A1B2C3", sender: "NAGAD" });
  assert.equal(r1.status, "waiting_form");
  await seedForm(db, { amount: 200, method: "nagad", trxId: "72A1B2C3" });
  const r2 = await tryApprove(db, "DCU-ABCD-EFGH");
  assert.equal(r2.status, "approved");
});
await ta("duplicate SMS delivery -> approved once, total not doubled", async () => {
  const db = new FakeDb(); await seedForm(db);
  const sms = { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" };
  await recordSms(db, sms);
  const r = await recordSms(db, sms);
  assert.equal(r.duplicate, true);
  assert.equal(db.docs.get("support_leaderboard/" + boardKey("Rahim", false, "x")).total, 100);
});
await ta("amount mismatch stays pending", async () => {
  const db = new FakeDb(); await seedForm(db, { amount: 500 });
  const r = await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  assert.deepEqual([r.status, r.action], ["pending", "amount_mismatch"]);
  assert.equal(db.docs.get("support_requests/DCU-ABCD-EFGH").status, "pending");
});
await ta("method mismatch stays pending", async () => {
  const db = new FakeDb(); await seedForm(db, { method: "nagad" });
  const r = await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  assert.equal(r.action, "method_mismatch");
});
await ta("same donor twice -> leaderboard adds up", async () => {
  const db = new FakeDb();
  await seedForm(db);
  await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  await seedForm(db, { code: "DCU-JKLM-NPQR", amount: 50, trxId: "ZZZ111YYY2" });
  await recordSms(db, { method: "bkash", amount: 50, trxId: "ZZZ111YYY2", sender: "bKash" });
  assert.equal(db.docs.get("support_leaderboard/" + boardKey("Rahim", false, "x")).total, 150);
});
t("donor mobile parsed from sms", () => {
  assert.equal(parseSms("bKash", "You have received Tk 10.00 from 01798331723. Fee Tk 0.00. TrxID DLC7Q1OSRL").donorMobile, "01798331723");
  assert.equal(parseSms("NAGAD", "Money Received. Amount: Tk 100.00 Sender: 01812345678 TxnID: 72A1B2C3").donorMobile, "01812345678");
});
await ta("same name+mobile adds, different mobile separate", async () => {
  const db = new FakeDb();
  await seedForm(db);
  await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash", donorMobile: "01712345678" });
  await seedForm(db, { code: "DCU-JKLM-NPQR", amount: 50, trxId: "ZZZ111YYY2" });
  await recordSms(db, { method: "bkash", amount: 50, trxId: "ZZZ111YYY2", sender: "bKash", donorMobile: "01712345678" });
  const key = boardKey("Rahim", false, "x", mobileHashOf("01712345678"));
  assert.equal(db.docs.get("support_leaderboard/" + key).total, 150);
  await seedForm(db, { code: "DCU-STUV-WXYZ", amount: 70, trxId: "QQQ222WWW3" });
  await recordSms(db, { method: "bkash", amount: 70, trxId: "QQQ222WWW3", sender: "bKash", donorMobile: "01912345678" });
  assert.equal(db.docs.get("support_leaderboard/" + key).total, 150);
  assert.equal(db.docs.get("support_leaderboard/" + boardKey("Rahim", false, "x", mobileHashOf("01912345678"))).total, 70);
});
await ta("legacy name-only total carried into name+mobile row", async () => {
  const db = new FakeDb();
  db.docs.set("support_leaderboard/" + boardKey("Rahim", false, "x"), { name: "Rahim", anonymous: false, total: 10, hidden: false });
  await seedForm(db, { amount: 40 });
  await recordSms(db, { method: "bkash", amount: 40, trxId: "BKA123XYZ9", sender: "bKash", donorMobile: "01712345678" });
  assert.equal(db.docs.get("support_leaderboard/" + boardKey("Rahim", false, "x", mobileHashOf("01712345678"))).total, 50);
  assert.equal(db.docs.has("support_leaderboard/" + boardKey("Rahim", false, "x")), false);
});
await ta("donorRank after approval", async () => {
  const db = new FakeDb();
  db.docs.set("support_leaderboard/n_other", { name: "Other", anonymous: false, total: 500, hidden: false });
  await seedForm(db);
  await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash", donorMobile: "01712345678" });
  assert.deepEqual(await donorRank(db, "DCU-ABCD-EFGH"), { rank: 2, total: 100 });
  assert.equal(await donorRank(db, "DCU-XXXX-YYYY"), null);
});
await ta("anonymous donor -> anon board row, name null", async () => {
  const db = new FakeDb(); await seedForm(db, { anonymous: true });
  await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  const row = db.docs.get("support_leaderboard/anon_DCU-ABCD-EFGH");
  assert.deepEqual([row.name, row.anonymous, row.total], [null, true, 100]);
});
await ta("cancelled donation not revived by SMS", async () => {
  const db = new FakeDb(); await seedForm(db);
  db.docs.get("support_requests/DCU-ABCD-EFGH").status = "cancelled";
  const r = await recordSms(db, { method: "bkash", amount: 100, trxId: "BKA123XYZ9", sender: "bKash" });
  assert.equal(r.status, "cancelled");
});
await ta("unknown code -> not_found", async () => {
  assert.equal((await tryApprove(new FakeDb(), "DCU-ABCD-EFGH")).status, "not_found");
});

/* ---------- payload extraction ---------- */
t("extract JSON variants", () => {
  assert.deepEqual(extractFields('{"from":"bKash","content":"hi"}', "application/json"),
    { sender: "bKash", message: "hi", key: "" });
  assert.equal(extractFields('{"sender":"NAGAD","message":"x","key":"k"}', "").key, "k");
});
t("extract form encoded", () => {
  const r = extractFields("sender=bKash&message=You+have+received", "application/x-www-form-urlencoded");
  assert.deepEqual([r.sender, r.message], ["bKash", "You have received"]);
});
t("extract URL-encoded JSON params (SmsForwarder form body)", () => {
  const sms = "You have received Tk 10.00 from 01798331723. Fee Tk 0.00. Balance Tk 170.76. TrxID DLC7Q1OSRL at 12/12/2026 14:19";
  const body = encodeURIComponent(JSON.stringify({ sender: "bKash", message: sms })).replace(/%20/g, "+");
  const r = extractFields(body, "application/x-www-form-urlencoded");
  assert.deepEqual([r.sender, r.message], ["bKash", sms]);
  const p = parseSms(r.sender, r.message);
  assert.deepEqual([p.method, p.amount, p.trxId], ["bkash", 10, "DLC7Q1OSRL"]);
});
t("extract JSON inside form value", () => {
  const r = extractFields("params=" + encodeURIComponent('{"sender":"bKash","message":"hi TrxID ABC123XYZ9"}'), "application/x-www-form-urlencoded");
  assert.equal(r.sender, "bKash");
});
t("extract plain text", () => {
  assert.equal(extractFields("You have received Tk 100", "text/plain").message, "You have received Tk 100");
});

/* ---------- firestore value codec ---------- */
t("value codec roundtrip", () => {
  for (const v of [null, true, 100, 100.5, "abc", [1, "x"], { a: 1, b: "y" }]) {
    assert.deepEqual(decodeValue(encodeValue(v)), v);
  }
  const d = new Date("2026-12-12T00:00:00Z");
  assert.equal(decodeValue(encodeValue(d)).getTime(), d.getTime());
});

t("trx O/0 variants", () => {
  const v = trxVariants("DLC7Q1OSRL");
  assert.ok(v.includes("DLC7Q1OSRL") && v.includes("DLC7Q10SRL"));
  assert.deepEqual(trxVariants("ABC123"), ["ABC123"]);
});

console.log(`\n${passed} tests passed`);
