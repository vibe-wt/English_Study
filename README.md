# English Study Coach

A lightweight AI English speaking coach app for personal daily practice. The product is optimized for one short loop: start fast, speak in English, get supportive feedback, save useful phrases, and review history without a heavy education-platform feel.

## Product direction

- Personal-use app, not a commercial learning platform
- Open fast and start speaking quickly
- Focus on speaking flow, follow-up questions, feedback, flashcards, and progress
- Text-first MVP with a clean path for future speech input

Detailed product and technical planning lives in [`docs/mvp-blueprint.md`](/Users/wutong/Code/English_Study/docs/mvp-blueprint.md).

## MVP features

- Home page with quick-start entry and lightweight trend snapshot
- Practice page with AI-style English conversation and follow-up questions
- Feedback page with score, strengths, improvements, rewrite, and memory sentence
- Flashcards page generated from the session
- History page with session log and trend view
- API routes for session lifecycle, history, and stats
- AI provider abstraction with a mock implementation
- Database schema draft for future PostgreSQL persistence

## Tech stack

- Next.js App Router
- React 19
- TypeScript
- Plain CSS

### Why this stack

- One repo for UI, route handlers, and server-side state is the fastest MVP path
- TypeScript keeps the app, API routes, and AI service contract aligned
- The AI layer is already isolated so real LLM/STT/TTS providers can be swapped in later

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Copy environment template:

```bash
cp .env.example .env.local
```

3. Start the dev server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Run the mobile app

The repo now includes a real Expo / React Native client in [`mobile`](/Users/wutong/Code/English_Study/mobile).

### Mobile Node version

Use Node `22` for the Expo mobile app. Expo SDK 53 is stable on Node `20` or `22`; avoid Node `25`, which can cause `expo start` or simulator tooling to behave unpredictably.

If you use `nvm`, switch before installing or starting the mobile app:

```bash
cd mobile
nvm use
```

The recommended version is also pinned in [`mobile/.nvmrc`](/Users/wutong/Code/English_Study/mobile/.nvmrc), and [`mobile/package.json`](/Users/wutong/Code/English_Study/mobile/package.json) declares `node >=20 <23`.

1. Install mobile dependencies:

```bash
cd mobile
npm install
```

2. Start Expo:

```bash
npm run start
```

If you want the mobile app to call the local web/API server, set the API base URL before starting Expo:

```bash
EXPO_PUBLIC_API_BASE_URL=http://YOUR_LOCAL_IP:3001 npm run start
```

For iOS Simulator on the same Mac, `http://localhost:3001` also works.

3. Then open it with:

- iOS Simulator via `npm run ios`
- Android Emulator via `npm run android`
- Expo Go by scanning the QR code

## Environment variables

See [`.env.example`](/Users/wutong/Code/English_Study/.env.example).
Use [`.env.local`](/Users/wutong/Code/English_Study/.env.local) for real secrets. Keep `.env.example` as placeholders only.

- `AI_PROVIDER`: current provider switch, defaults to `mock`
- `DASHSCOPE_API_KEY`: API key for Aliyun Bailian
- `DASHSCOPE_BASE_URL`: defaults to the Beijing compatible endpoint
- `DASHSCOPE_MODEL`: defaults to `qwen-plus`
- `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL`: optional generic OpenAI-compatible fallback
- `DATABASE_URL`: reserved for persistence phase
- `STT_PROVIDER` / `TTS_PROVIDER`: reserved for future speech pipeline work

To enable the real Bailian-backed coach:

```bash
cp .env.example .env.local
```

Then set:

```bash
AI_PROVIDER=dashscope
DASHSCOPE_API_KEY=your_key_here
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-plus
```

For Singapore region, set:

```bash
DASHSCOPE_BASE_URL=https://dashscope-intl.aliyuncs.com/compatible-mode/v1
```

If the compatible chat request fails or no key is configured, the app falls back to the mock provider so the MVP remains runnable.

## Main flow

1. Start practice
2. Send English text input
3. Receive a coach reply with a natural follow-up question
4. End the session
5. Review feedback
6. Review flashcards
7. Revisit history and learning trends

## Project structure

```text
English_Study/
├── app/
│   ├── api/
│   ├── feedback/
│   ├── flashcards/
│   ├── history/
│   ├── practice/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── db/
│   └── schema.sql
├── docs/
│   └── mvp-blueprint.md
├── lib/
│   ├── ai-service.ts
│   ├── mock-ai-service.ts
│   ├── session-store.ts
│   ├── format.ts
│   └── types.ts
├── mobile/
│   ├── App.tsx
│   ├── app.json
│   ├── package.json
│   └── src/
├── .env.example
├── package.json
└── tsconfig.json
```

## Current architecture notes

- The app currently stores sessions in memory so the project stays runnable without infrastructure.
- `lib/ai-service.ts` defines the coach provider contract.
- `lib/mock-ai-service.ts` supplies the fallback mock implementation.
- `lib/openai-provider.ts` supplies the real OpenAI-compatible implementation, now configured for Aliyun Bailian by default.
- [`db/schema.sql`](/Users/wutong/Code/English_Study/db/schema.sql) contains the persistence-ready relational schema for `users`, `sessions`, `utterances`, `feedback_reports`, `flashcards`, `review_logs`, and `learning_stats`.

## Assumptions

- Single-user personal workflow for now, so there is no login friction in the MVP
- Text input is the only active input mode in the UI
- Speech input is reserved structurally through `inputMode` and future provider env vars
- Restarting the server resets in-memory generated sessions
- Seed sessions are included so feedback, flashcards, history, and trends are visible on first launch

## Verification

```bash
npm run typecheck
npm run build
```

## Next steps

- Replace the in-memory store with PostgreSQL or Supabase persistence
- Add a real LLM-backed coach provider
- Add STT/TTS providers behind the same service abstraction
- Persist flashcard review logs and learning stats
