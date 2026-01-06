# Indexer (reference)

The indexer is responsible for:
- discovering seeds
- fetching allowed artifacts
- verifying integrity (hashes + signatures, where possible)
- normalizing outputs
- building deterministic search artifacts (manifests + shard dumps)

This scaffold provides a minimal, dependency-free Python indexer that:
- reads a seed list
- fetches `/.well-known/ai-trust-hub.json`
- writes `artifacts/out/ai-search-index.json` (demo)

For real verification you can wire in:
- `minisign -Vm <file> -P <pubkey>`
- or other TFWS-approved verification steps
