# Nagrik

Nagrik is a hackathon MVP for discovering Indian government welfare schemes, explaining eligibility in plain language, and simulating a citizen application/status flow.

It now includes broader multilingual UI support and a browser-based voice assistant for reading results aloud and handling simple voice commands.

## Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: MongoDB via Mongoose
- AI: OpenRouter API from the backend only

## Prerequisites

- Node.js 18 or newer
- MongoDB Atlas free-tier cluster or a local MongoDB instance
- An OpenRouter API key for the backend AI call

## Setup

### 1) Backend

```bash
cd backend
npm install
copy .env.example .env
npm run seed
npm run dev
```

### 2) Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Environment Variables

### backend/.env

- `PORT` - backend port, defaults to `5000`
- `MONGO_URI` - MongoDB connection string
- `MONGO_DB_NAME` - database name, defaults to `nagrik`
- `CLIENT_ORIGIN` - comma-separated allowed frontend origins for CORS
- `OPENROUTER_API_KEY` - backend-only OpenRouter key
- `OPENROUTER_MODEL` - free-tier model id, defaults to `meta-llama/llama-3.3-70b-instruct:free`
- `OPENROUTER_REFERER` - required OpenRouter header
- `OPENROUTER_TITLE` - required OpenRouter header

### frontend/.env

- `VITE_API_BASE_URL` - backend base URL, for example `http://localhost:5000`

## OpenRouter Key

Create a free OpenRouter account, generate an API key, and paste it into `backend/.env` as `OPENROUTER_API_KEY`. The backend sends the key to OpenRouter only; the frontend never sees it.

Before a demo, verify the configured free model still exists on the OpenRouter free model list at `openrouter.ai/models`. If it has been rotated out, change `OPENROUTER_MODEL` in `backend/.env`.

## Seed Data

Run the backend seed script after setting `MONGO_URI`:

```bash
cd backend
npm run seed
```

The seed loads 14 schemes, mixing central schemes and Karnataka state schemes, so the app is ready for a demo immediately.

## Simulated Features

This MVP simulates government portal behavior for the hackathon:

- Application submission is stored in MongoDB, but it is not a live government integration.
- Status updates use a demo-only admin endpoint.
- Document verification is a mock workflow, not an external verification service.
- Language support is static UI translation across multiple Indian languages, not live machine translation.
- Voice control uses the browser's built-in speech APIs where available.

## API

- `POST /api/citizens`
- `POST /api/match`
- `GET /api/schemes`
- `GET /api/schemes/:id`
- `POST /api/applications`
- `GET /api/applications/:citizenId`
- `PATCH /api/applications/:id/status`

## Known Limitations

- The AI response depends on the free OpenRouter model remaining available.
- The application status tracker is simulated for the demo.
- Language support is static text translation, not live machine translation.
- If MongoDB is not configured, the backend can fall back to a temporary in-memory database for local development only.
