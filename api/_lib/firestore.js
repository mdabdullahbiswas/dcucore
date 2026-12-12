// firestore.js — minimal Firestore REST client using a Firebase service
// account (admin access, bypasses security rules). No npm dependencies:
// JWT signing uses node:crypto, HTTP uses global fetch (Node 18+ on Vercel).
//
// Env (set in Vercel, never in code/chat):
//   FIREBASE_SERVICE_ACCOUNT  full JSON of the service-account key, OR
//   FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY

import { createSign } from "node:crypto";

function loadCredentials() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw) {
    try {
      const j = JSON.parse(raw);
      if (j.project_id && j.client_email && j.private_key) {
        return { projectId: j.project_id, clientEmail: j.client_email, privateKey: j.private_key };
      }
    } catch (_) { /* fall through */ }
    return null;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (projectId && clientEmail && privateKey) {
    privateKey = privateKey.replace(/\\n/g, "\n");
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

export function isConfigured() {
  return loadCredentials() !== null;
}

const b64url = buf => Buffer.from(buf).toString("base64url");

let tokenCache = { token: null, exp: 0 };

async function accessToken(cred) {
  const now = Math.floor(Date.now() / 1000);
  if (tokenCache.token && tokenCache.exp > now + 60) return tokenCache.token;
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({
    iss: cred.clientEmail,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const signer = createSign("RSA-SHA256");
  signer.update(header + "." + claims);
  const jwt = header + "." + claims + "." + signer.sign(cred.privateKey, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) throw new Error("oauth_failed_" + res.status);
  const j = await res.json();
  tokenCache = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return tokenCache.token;
}

/* ---------- Firestore value encoding ---------- */
export function encodeValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") {
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } };
  if (typeof v === "object") {
    const fields = {};
    for (const [k, val] of Object.entries(v)) fields[k] = encodeValue(val);
    return { mapValue: { fields } };
  }
  return { stringValue: String(v) };
}

export function decodeValue(v) {
  if (!v || typeof v !== "object") return null;
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return new Date(v.timestampValue);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decodeValue);
  if ("mapValue" in v) return decodeFields(v.mapValue.fields || {});
  return null;
}

export function decodeFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields || {})) out[k] = decodeValue(v);
  return out;
}

function encodeFields(data) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) fields[k] = encodeValue(v);
  }
  return fields;
}

export class Firestore {
  constructor() {
    this.cred = loadCredentials();
    if (!this.cred) throw new Error("firebase_not_configured");
    this.base = `https://firestore.googleapis.com/v1/projects/${this.cred.projectId}/databases/(default)/documents`;
    this.docPrefix = `projects/${this.cred.projectId}/databases/(default)/documents/`;
  }

  async req(method, path, body) {
    const token = await accessToken(this.cred);
    const res = await fetch(this.base + path, {
      method,
      headers: { authorization: "Bearer " + token, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (_) {}
    return { status: res.status, ok: res.ok, json };
  }

  // Returns decoded fields or null when the document does not exist.
  async get(path, transaction) {
    const q = transaction ? "?transaction=" + encodeURIComponent(transaction) : "";
    const r = await this.req("GET", "/" + path + q);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("firestore_get_" + r.status);
    return decodeFields(r.json.fields);
  }

  // Read several documents in ONE round-trip: { path: fields|null }
  async batchGet(paths) {
    const r = await this.req("POST", ":batchGet", {
      documents: paths.map(p => this.docPrefix + p),
    });
    if (!r.ok) throw new Error("firestore_batchget_" + r.status);
    const out = {};
    for (const item of (Array.isArray(r.json) ? r.json : [])) {
      const doc = item.found || item.missing;
      if (!doc) continue;
      const name = typeof doc === "string" ? doc : doc.name;
      const path = String(name || "").slice(this.docPrefix.length);
      out[path] = item.found ? decodeFields(item.found.fields) : null;
    }
    for (const p of paths) if (!(p in out)) out[p] = null;
    return out;
  }

  // List a collection: [{ id, ...fields }]
  async list(collection, pageSize = 300) {
    const r = await this.req("GET", "/" + collection + "?pageSize=" + pageSize);
    if (!r.ok) throw new Error("firestore_list_" + r.status);
    return (r.json.documents || []).map(d => ({
      id: String(d.name || "").split("/").pop(),
      ...decodeFields(d.fields),
    }));
  }

  // Create only if absent. Returns true when created, false when it existed.
  async create(path, data) {
    const slash = path.lastIndexOf("/");
    const parent = path.slice(0, slash);
    const id = path.slice(slash + 1);
    const r = await this.req("POST", "/" + parent + "?documentId=" + encodeURIComponent(id), {
      fields: encodeFields(data),
    });
    if (r.status === 409) return false;
    if (!r.ok) throw new Error("firestore_create_" + r.status);
    return true;
  }

  // Merge-write (create or update) a document.
  async set(path, data) {
    const r = await this.req("PATCH", "/" + path + "?updateMask.fieldPaths=" +
      Object.keys(data).map(encodeURIComponent).join("&updateMask.fieldPaths="), {
      fields: encodeFields(data),
    });
    if (!r.ok) throw new Error("firestore_set_" + r.status);
    return true;
  }

  // Read-modify-write inside a real Firestore transaction, retried on
  // contention. fn(tx) reads with tx.get(path) and queues tx.set(path, data)
  // (merge) / tx.create(path, data). Returning a value passes it through;
  // throwing aborts without writes.
  async transact(fn, attempts = 4) {
    let lastErr;
    for (let i = 0; i < attempts; i++) {
      const begin = await this.req("POST", ":beginTransaction", {});
      if (!begin.ok) throw new Error("firestore_begin_" + begin.status);
      const transaction = begin.json.transaction;
      const writes = [];
      const tx = {
        get: path => this.get(path, transaction),
        set: (path, data) => {
          writes.push({
            update: { name: this.docPrefix + path, fields: encodeFields(data) },
            updateMask: { fieldPaths: Object.keys(data) },
          });
        },
        delete: path => {
          writes.push({ delete: this.docPrefix + path });
        },
        create: (path, data) => {
          writes.push({
            update: { name: this.docPrefix + path, fields: encodeFields(data) },
            currentDocument: { exists: false },
          });
        },
      };
      try {
        const result = await fn(tx);
        if (writes.length) {
          const commit = await this.req("POST", ":commit", { transaction, writes });
          if (commit.status === 409 || commit.status === 400) {
            lastErr = new Error("firestore_commit_" + commit.status);
            continue; // contention — retry the whole transaction
          }
          if (!commit.ok) throw new Error("firestore_commit_" + commit.status);
        } else {
          await this.req("POST", ":rollback", { transaction }).catch(() => {});
        }
        return result;
      } catch (e) {
        await this.req("POST", ":rollback", { transaction }).catch(() => {});
        throw e;
      }
    }
    throw lastErr || new Error("firestore_transaction_failed");
  }
}
