# CafeFinder

Find cafes near you in Baku. Angular frontend, NestJS API, Geoapify data.

Live demo: https://cafe-finder-c.vercel.app

## Setup

Requires Node.js 24.

```bash
npm ci
cp apps/backend/.env.example apps/backend/.env   # add your Geoapify key
npm run start:backend
npm run start:frontend
```

The development frontend calls the deployed API. Change `apiUrl` in
`apps/frontend/src/environments/environment.development.ts` to use a local one.

## Scripts

`npm test`, `npm run lint`, `npm run build`

## API

- `GET /health`
- `GET /cafes/nearby?lat=&lng=&radius=`
- `GET /cafes/:id`

The API allows 60 requests per minute per client IP. The limit is held in memory,
so it applies per server instance.
