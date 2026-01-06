# API (v1)

## GET /healthz
Returns basic health payload.

## GET /search/v1?q=QUERY&limit=20&lane=stable|sandbox
- `lane=stable` (default): uses accepted contributions only
- `lane=sandbox`: may include pending contributions (evaluation)

Response schema: `schemas/search-response.schema.json`

## POST /contrib/v1/submit
Append-only. Accepts `contribution.json` signed by the author.

Body schema: `schemas/contribution.schema.json`

Important:
- This endpoint stores the contribution; it does **not** change stable behavior.

## GET /contrib/v1/accepted
Serves the currently published accepted-set artifact (signed by maintainers).

Response schema: `schemas/accepted-set.schema.json`
