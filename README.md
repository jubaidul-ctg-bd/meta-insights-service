# Resilient Meta API Integration Service

NestJS backend that simulates syncing Meta Ads insights from an unreliable external API.

## Tech Stack

- NestJS
- PostgreSQL (TypeORM)
- BullMQ + Redis

## Implemented Requirements

- Simulated Meta API with random outcomes:
  - Success
  - Temporary failure
  - Rate limit error (includes retry-after delay)
- Async processing with BullMQ queue
- Exponential backoff retry for generic API failures
- Explicit rate-limit handling with delayed retry
- Idempotent storage via DB unique constraint + upsert
- Required endpoints:
  - POST /sync-insights
  - GET /insights

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env file:

```bash
cp .env.example .env
```

3. Start infrastructure (Postgres + Redis):

```bash
docker compose up -d
```

4. Run the app:

```bash
npm run start:dev
```

Service starts on http://localhost:3000

## API Endpoints

### POST /sync-insights

Triggers an async sync job.

Optional body:

```json
{
  "date": "2026-04-05"
}
```

Sample response:

```json
{
  "jobId": "15",
  "status": "queued",
  "date": "2026-04-05"
}
```

### GET /insights

Fetches stored insights from PostgreSQL.

Optional query params:

- campaignId
- dateFrom (YYYY-MM-DD)
- dateTo (YYYY-MM-DD)
- limit (1-500, default 100)

Example:

```bash
curl "http://localhost:3000/insights?campaignId=cmp_1001&dateFrom=2026-04-01&limit=20"
```

## Design Decisions

- Queue-first sync execution:
  - POST endpoint only enqueues work, keeping HTTP response fast and resilient.
- Idempotency in the database layer:
  - Unique index on (campaign_id, date) + upsert guarantees no duplicate rows for the same campaign/date pair.
- Retry strategy in worker:
  - Generic API errors use exponential backoff + jitter.
  - Rate-limit errors respect retry-after + jitter.
- Practical defaults:
  - TypeORM synchronize is enabled by default for quick local setup (can disable via DB_SYNC=false).

## Tradeoffs

- TypeORM synchronize:
  - Great for local/dev speed, but migrations are safer for production.
- In-process mock API:
  - Keeps the project compact and easy to run, but a separate mock server could better mimic real network behavior.
- Single queue/worker process:
  - Simpler operationally, but high-throughput systems may split API and worker deployments.

## Useful Commands

```bash
# build
npm run build

# unit tests
npm run test
```
