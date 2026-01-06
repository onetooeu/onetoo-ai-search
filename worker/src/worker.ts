import { canonicalize } from "../../common/canon";

type Env = {
  LANE_DEFAULT: string;
  MAX_LIMIT: string;
  // PENDING_KV?: KVNamespace;
  // ARTIFACTS_R2?: R2Bucket;
};

function json(data: unknown, status = 200, headers: Record<string,string> = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers }
  });
}

function nowIso() {
  return new Date().toISOString();
}

// Minimal in-memory “pending” store for local dev.
// In production, bind KV/R2/D1.
const pending: { id: string; raw: any; received_at: string }[] = [];

function sha256Hex(input: string): string {
  // WebCrypto SHA-256
  // Note: returns Promise-like in Workers; we wrap async in callers.
  throw new Error("sha256Hex not initialized");
}

async function sha256HexAsync(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2,"0")).join("");
}

function clampLimit(v: string | null, maxDefault: number) {
  const n = v ? Number(v) : maxDefault;
  if (!Number.isFinite(n) || n <= 0) return maxDefault;
  return Math.min(Math.floor(n), 100);
}

function getLane(u: URL, env: Env) {
  const lane = (u.searchParams.get("lane") || env.LANE_DEFAULT || "stable").toLowerCase();
  return (lane === "sandbox") ? "sandbox" : "stable";
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const u = new URL(req.url);

    if (u.pathname === "/healthz") {
      return json({ ok: true, service: "onetoo-ai-search", time: nowIso() });
    }

    if (u.pathname === "/search/v1" && req.method === "GET") {
      const q = (u.searchParams.get("q") || "").trim();
      const lane = getLane(u, env);
      const limit = clampLimit(u.searchParams.get("limit"), Number(env.MAX_LIMIT || 20));

      // This is a placeholder search implementation:
      // - in production, read index shards from R2 / KV / external store
      // - here we return deterministic demo results
      const results = q ? [{
        url: "https://onetoo.eu/",
        title: "onetoo.eu — AI HUB INFRASTRUCTURE",
        snippet: "Trust-first, archival-grade reference trust hub.",
        score: 1.0,
        trust: { status: "verified", signals: ["tfws-v2", "signed-dumps"], artifacts: ["https://onetoo.eu/.well-known/ai-trust-hub.json"] }
      }] : [];

      return json({
        version: "1.0",
        query: q,
        lane,
        results: results.slice(0, limit),
        proof: {
          generated_at: nowIso(),
          accepted_set: {
            url: "https://onetoo.eu/dumps/contrib-accepted.json",
            sha256: "TODO",
            sig_url: "https://onetoo.eu/dumps/contrib-accepted.json.minisig"
          },
          verified_sources: [
            { base_url: "https://onetoo.eu", status: "partial", checks: ["fetch-ok (demo)"] }
          ]
        }
      });
    }

    if (u.pathname === "/contrib/v1/submit" && req.method === "POST") {
      // In production you MUST:
      // - verify signature
      // - enforce rate limits
      // - enforce replay window (nonce cache)
      // - store append-only (KV list, R2 object, or D1)
      let body: any;
      try {
        body = await req.json();
      } catch {
        return json({ ok: false, error: "invalid_json" }, 400);
      }

      // Canonicalize then compute contribution id = sha256(canonical_json)
      const canon = canonicalize(body);
      const id = await sha256HexAsync(canon);

      // Naive replay guard for local dev (id uniqueness)
      if (pending.some(x => x.id === id)) {
        return json({ ok: false, error: "duplicate", id }, 409);
      }

      pending.push({ id, raw: body, received_at: nowIso() });

      return json({ ok: true, id, stored: "memory", note: "Not applied to stable lane until accepted-set is published." }, 202);
    }

    if (u.pathname === "/contrib/v1/pending" && req.method === "GET") {
      // In production: protect this endpoint (maintainers only).
      return json({ ok: true, count: pending.length, items: pending });
    }

    return json({ ok: false, error: "not_found" }, 404);
  }
};
