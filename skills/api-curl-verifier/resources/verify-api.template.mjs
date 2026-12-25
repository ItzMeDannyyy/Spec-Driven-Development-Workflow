#!/usr/bin/env node
/**
 * Repeatable Cross-Platform API Regression Script (Windows / Linux / macOS)
 * Usage:
 *   node scripts/verify-api.mjs
 *   BASE_URL=http://localhost:3001 node scripts/verify-api.mjs
 *
 * Exits 0 if all happy + negative assertions pass, non-zero on any failure.
 */

const BASE_URL = (process.env.BASE_URL || "http://localhost:3001").replace(/\/+$/, "");

let passed = 0;
let failed = 0;
const results = [];

/** Minimal cookie jar for HttpOnly session cookie flows (supports User A & User B IDOR checks). */
class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  capture(headers) {
    const setCookies = typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : (headers.get("set-cookie") ? [headers.get("set-cookie")] : []);
    for (const raw of setCookies) {
      const [pair] = raw.split(";");
      const idx = pair.indexOf("=");
      if (idx > 0) {
        const name = pair.slice(0, idx).trim();
        const val = pair.slice(idx + 1).trim();
        if (!val) this.cookies.delete(name);
        else this.cookies.set(name, val);
      }
    }
  }
  header() {
    return Array.from(this.cookies.entries()).map(([k, v]) => `${k}=${v}`).join("; ");
  }
}

async function req(method, path, { body, jar, headers = {} } = {}) {
  const reqHeaders = { ...headers };
  if (body !== undefined) reqHeaders["Content-Type"] = "application/json";
  if (jar && jar.header()) reqHeaders["Cookie"] = jar.header();

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (jar) jar.capture(res.headers);

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, json, text };
}

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    results.push({ name, ok: true });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    failed += 1;
    results.push({ name, ok: false, error: err.message });
    console.error(`[FAIL] ${name} -> ${err.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function main() {
  console.log(`Running API regression checks against ${BASE_URL}\n`);

  // 1. Health & Unknown Route Negative Check
  await check("GET /api/health -> 200 { ok: true }", async () => {
    const r = await req("GET", "/api/health");
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.ok === true, `Expected { ok: true }, got ${r.text}`);
  });

  await check("GET /api/nonexistent -> 404 error envelope", async () => {
    const r = await req("GET", "/api/nonexistent");
    assert(r.status === 404, `Expected 404, got ${r.status}`);
    assert(Boolean(r.json?.error?.code), `Missing error.code in ${r.text}`);
  });

  // 2. Add project-specific happy + negative + IDOR checks here following SPEC.md
  // Example:
  // const jarA = new CookieJar();
  // const jarB = new CookieJar();
  // ...

  console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${passed + failed})`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("Fatal error running API verification:", err);
  process.exit(1);
});
