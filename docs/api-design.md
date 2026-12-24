# REST API

`GET /api/v1/health` is public and returns HTTP 200 with `Cache-Control: no-store`. Example:

```json
{"status":"UP","service":"placesync-backend","timestamp":"2026-12-24T10:30:00Z"}
```

The UTC timestamp is generated per request. This endpoint checks HTTP liveness only. No credentials, SQL details or host information are exposed. The UI uses a five-second timeout.

Development profile: `/swagger-ui/index.html` and `/v3/api-docs`. Other routes are denied by default. Only allow the configured frontend origin for API reads.

Future conventions: validated JSON DTOs, plural resources, paginated collections, 201 for creation, 400 validation, 401 missing authentication, 403 denied access, 404 missing resource and 409 conflicting state. Use centralized problem details without stack traces.
