# Acceptance policy (deterministic)

A contribution may be accepted only if ALL are true:

1) Signature verified (author key is allowlisted or meets reputation policy)
2) Timestamp within replay window (e.g., ±7 days) OR explicitly “historical”
3) Nonce not seen before for the author key (replay prevention)
4) Payload passes schema validation for the declared `type`
5) For `seed_add`:
   - base URL is HTTPS
   - path scope is restricted to TFWS allowed endpoints
   - the target publishes `/.well-known/minisign.pub` and at least one signed dump
6) For ranking/spam rules:
   - rule language is limited (no arbitrary code execution)
   - rule evaluation is deterministic
