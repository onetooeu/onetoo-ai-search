# Canonical JSON for signing

To avoid signature ambiguity, contributions must be signed over a canonical form.

Recommended rules:
- UTF-8
- object keys sorted lexicographically
- no insignificant whitespace
- arrays preserved in order
- numbers serialized in minimal form

This repo uses `common/canon.ts` for canonicalization in the Worker and `common/canon.py` in the indexer.
