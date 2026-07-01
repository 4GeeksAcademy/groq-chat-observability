# Groq Chat Observability

A Next.js proof-of-concept chat interface powered by the Groq API, with session token metrics and browser persistence.

## Environment Setup

This project calls Groq through a secure server-side Next.js API route at `POST /api/chat`.

The Groq API key must stay server-side only. Do not expose it to the browser and do not use `NEXT_PUBLIC_GROQ_API_KEY`.

Copy the example environment file and add your key:

```bash
cp .env.example .env.local
```

Set `GROQ_API_KEY` in `.env.local`. That file is gitignored and must not be committed.

## Getting Started

Install dependencies if needed, then run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Architecture

```text
Browser → /api/chat → server-side Groq call
```

More specifically:

```text
app/page.tsx → POST /api/chat → app/api/chat/route.ts → Groq Chat Completions API
```

- The browser sends the full conversation history to `/api/chat`.
- The server route reads `process.env.GROQ_API_KEY` and calls Groq with native `fetch`.
- Token usage, model name, and response time are accumulated in the UI.
- Conversation history and metrics persist in `localStorage` across refreshes.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```
