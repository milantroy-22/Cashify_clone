# Backend: product assessments and enquiries

The API runs in `server.mjs`. It keeps the existing in-memory demo mode when `DATABASE_URL` is not set. With Prisma configured, product listings, current inspections, and enquiries are stored in PostgreSQL.

## Database setup

Install Prisma, set `DATABASE_URL` to a PostgreSQL connection string, then generate the client and apply the schema:

```powershell
npm.cmd install @prisma/client prisma
npm.cmd exec -- prisma generate
npm.cmd exec -- prisma db push
npm.cmd run dev
```

On first API startup, the current catalogue and sample inspection records are inserted if missing. Existing listings and inspections are not overwritten.

## Endpoints

- `GET /api/products/:slug/assessment` returns the latest inspection and a calculated price breakdown.
- `POST /api/enquiries` validates the name and 10 digit phone number, then saves the enquiry against its product listing.
- `POST /api/v1/products/:slug/assessment` saves a new inspection and makes it the current assessment. Set `INSPECTION_API_KEY` in the server environment and pass the same value in the `x-inspection-api-key` header.

Example inspection payload:

```json
{
  "ageYears": 2,
  "conditionGrade": "GOOD",
  "complaints": ["Light frame wear"],
  "referencePrice": 42000
}
```

The demo pricing formula applies a 6% age adjustment per year (capped at 30%), a 3% adjustment when complaints are reported, and a condition adjustment of −8% for `FAIR`, 0% for `GOOD`, or +4% for `SUPERB`. Real inspection data can replace the sample records through the secured inspection endpoint.
