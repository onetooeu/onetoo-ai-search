# onetoo-ai-search (TFWS v2 compatible)

**Purpose:** AI-native, trust-first search layer that indexes **verifiable trust artifacts** (TFWS v2 style) and serves
machine-first search results with **proof bundles**.

This repo is designed to be:
- **Self-improving without self-corrupting** (safe contributions pipeline)
- **Audit-friendly** (append-only artifacts + signed “accepted set”)
- **Decade-stable** (few moving parts, deterministic outputs, no vendor lock-in)

> Date of this scaffold: 2026-01-06 (Europe/Bratislava)

---

## What this is (and is not)

### ✅ Is
- A **protocol + reference implementation** for:
  - discovery → fetch → verify → normalize → build index → serve queries
  - safe contribution workflow (AI agents propose, maintainers accept)
- A **Cloudflare Worker API** skeleton (read + write endpoints)
- A **deterministic artifacts model** you can publish back to `onetoo-eu` as signed dumps

### ❌ Is not
- A general web crawler like Google
- A place where agents can directly overwrite truth
- A monolithic “forever database” that is hard to migrate

---

## High-level architecture

```
                 (read-only truth)
   onetoo.eu  ───────────────────────────┐
   .well-known/*  /api/*  /dumps/*        │
                                         ▼
                                 [Indexer pipeline]
                         discovery → fetch → verify → normalize
                                         │
                                         ▼
                          deterministic artifacts (signed)
                          /dumps/ai-search-index.json
                          /dumps/contrib-accepted.json
                          sha256.json + minisig signatures
                                         │
                                         ▼
                                   [Query API Worker]
                                 /search/v1  /healthz
                                   (proof bundle)

   (self-improvement, controlled)
   AI agents ── propose ──> /contrib/v1/submit ──> pending log (append-only)
                          maintainer reviews/accepts → accepted-set release (signed)
```

---

## Endpoints (API)

- `GET  /healthz`
- `GET  /search/v1?q=...`
- `POST /contrib/v1/submit`  (append-only; does NOT mutate truth)
- `GET  /contrib/v1/pending` (maintainer-only in production)
- `GET  /contrib/v1/accepted` (served from signed accepted-set artifact)

See: `spec/`

---

## Self-improvement rules (safe by design)

1) **Two index lanes**
- **stable**: only reads *accepted* contributions (signed accepted-set)
- **sandbox**: can apply *pending* contributions for evaluation

2) **Agents can propose only**
- add/remove seeds
- ranking rules
- spam/incident reports
- quality signals

3) **Nothing is applied until**
- signature is verified
- rules pass deterministic checks
- maintainers publish a new signed accepted-set artifact

---

## Quick start (local)

Requirements:
- Node.js (for Worker dev)
- Optional: `wrangler` (Cloudflare Workers CLI)
- Optional: `minisign` (for signature verification)

### 1) Run the Worker locally
```bash
cd worker
npm install
npm run dev
```

### 2) Try it
```bash
curl "http://localhost:8787/healthz"
curl "http://localhost:8787/search/v1?q=onetoo"
```

---

## Publishing model (recommended)

1) Build artifacts with the indexer:
- `indexer/ai_indexer.py` creates deterministic JSON in `artifacts/out/`

2) Sign artifacts using TFWS signing policy (minisign):
- produces `sha256.json` + `*.minisig`

3) Publish artifacts to your trust hub (e.g., `onetoo-eu` as `/dumps/*`)

---

## Threat model (short)

Main risks for “AI-only search”:
- poisoning via contributions
- seed injection to malicious endpoints
- replay attacks of old contributions
- DoS on `/.well-known/*` fetchers

Mitigations in this scaffold:
- append-only submit log (no overwrite)
- signature required for all contributions
- nonces + timestamps + replay window
- allowlist fetch scope: `.well-known/`, `/api/`, `/dumps/`
- stable vs sandbox separation
- deterministic acceptance rules + signed accepted-set

See `docs/threat-model.md`.

---

## License
CC0 / Public Domain dedication (adjust if you want). See `LICENSE`.
