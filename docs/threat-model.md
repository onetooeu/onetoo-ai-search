# Threat model (pragmatic)

## Assets to protect
- Integrity of the **stable lane** index and query behavior
- Integrity of published artifacts (`accepted-set`, `index-manifest`, hashes, signatures)
- Availability of trust hub endpoints (avoid crawler loops / DoS)

## Adversaries
- Poisoning attacker (submits malicious contributions)
- Seed injector (tries to make the crawler fetch untrusted endpoints)
- Replay attacker (re-submits old contributions)
- DoS / burst bot traffic (hammers well-known endpoints or query API)

## Controls (this repo)
1) **Append-only logs**
- submissions go to `pending` log (never overwrite)
2) **Signature required**
- every contribution is signed
3) **Replay resistance**
- timestamp + nonce, with server-side replay cache
4) **Scope-limited crawling**
- allowlist of paths
5) **Two lanes**
- stable uses accepted set only
- sandbox can evaluate pending
6) **Deterministic acceptance**
- maintainers publish signed accepted-set artifact

## Operational controls (recommended)
- WAF rate limits on `/.well-known/*` and `/dumps/*`
- Cache-Control for dumps (short) + immutable for versioned artifacts
- Separate keys for: contributors vs maintainers
