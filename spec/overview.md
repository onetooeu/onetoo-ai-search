# Protocol overview (TFWS v2 aligned)

This system indexes **trust artifacts**, not the entire web.

## Artifact sources (read-only truth)
Allowed paths (default):
- `/.well-known/*`
- `/api/v1/*`
- `/dumps/*`

## Core artifacts (suggested)
- `/.well-known/ai-trust-hub.json`
- `/.well-known/minisign.pub`
- `/dumps/sha256.json` + `/dumps/sha256.json.minisig`
- `/dumps/release.json` + `/dumps/release.json.minisig`

## Deterministic outputs (this search layer)
- `contrib-pending.jsonl` (append-only log; may stay private)
- `contrib-accepted.json` (signed “accepted set”)
- `ai-search-index.json` (index manifest; references shard dumps)

All three can be published as signed dumps back to your trust hub.

## Query responses must include a “proof bundle”
- what was verified (signature, hashes, key id)
- which accepted-set version was used
- freshness hints (timestamps, ETags)
