# AI English Coach MVP Blueprint

## 1. Product definition

### One-line positioning
A lightweight personal AI English speaking coach for daily 10-minute practice, follow-up questions, encouraging corrections, and review.

### Target user
- Primary user: one self-motivated English learner using the app personally, not for classroom management
- Main motivation: speak English every day with minimal startup friction
- Success signal: open the app, start within 3 seconds, finish a short session, and see clear feedback

### MVP scope
- Start a practice session quickly
- Exchange text messages with an AI coach
- Receive natural follow-up questions
- End the session and generate supportive feedback
- Generate flashcards from the session
- Save session history
- Show lightweight learning trends

### Out of scope for MVP
- Social features
- Payment flows
- Admin dashboards
- Multi-user classroom tooling
- Complex gamification
- Full speech pipeline implementation

### Core user flow
1. Open app
2. Start a practice session
3. Answer in English by text
4. Receive a follow-up question from the coach
5. Repeat for a few turns
6. End the session
7. Review score, corrections, and rewritten phrasing
8. Review generated flashcards
9. Revisit history and recent trends later

## 2. Page structure

### Pages
- `/`: home dashboard with quick start, recent snapshot, and learning trend
- `/practice`: active conversation flow
- `/feedback`: session report with strengths, improvements, rewrite, and sentence to remember
- `/flashcards`: session-generated review cards
- `/history`: completed sessions and trend view

### Navigation flow
- Home -> Practice
- Practice -> Feedback
- Feedback -> Flashcards
- Home -> History
- History -> Feedback / Flashcards

### Core modules by page
- Home: hero CTA, key stats, recommended next step, trend panel, latest session
- Practice: topic chips, conversation transcript, text input, end-session action
- Feedback: overall score, strengths, improvements, focus areas, rewrite, memory sentence
- Flashcards: generated phrase cards with example and tip
- History: recent sessions list plus lightweight trend summary

## 3. Technical architecture

### Frontend stack
- Next.js App Router
- React 19
- TypeScript
- Plain CSS modules-free global styling for fast MVP iteration

### Why this stack
- Next.js lets the app, API routes, and server rendering live in one codebase, which is the fastest way to ship the MVP
- TypeScript keeps the data model stable across pages, API handlers, and future provider swaps
- Keeping backend logic in route handlers avoids early microservice overhead

### Backend stack
- Next.js Route Handlers as the backend layer for MVP
- In-memory session store for the current runnable version
- PostgreSQL schema drafted for the persistence phase

### AI module design
- `lib/ai-service.ts` defines the coach provider contract
- `lib/mock-ai-service.ts` implements a mock provider used by the MVP
- Future providers can swap in behind the same interface for LLM, STT, and TTS services

### Audio processing design
- Current MVP uses text input only
- Session models already carry `inputMode` (`text` or `speech`)
- Future flow:
  1. capture audio
  2. send to STT provider
  3. append transcript as learner utterance
  4. call coach provider
  5. optionally synthesize TTS reply

### Auth and storage plan
- Current MVP assumes a single personal user and no login friction
- Persistence-ready design targets PostgreSQL or Supabase later
- A `users` table exists in schema so the app can grow into real persistence without changing the core model

## 4. Database design

### `users`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `email` | `TEXT` | Optional unique login/email |
| `display_name` | `TEXT` | Friendly name |
| `native_language` | `TEXT` | Defaults to `zh-CN` |
| `target_language` | `TEXT` | Defaults to `en` |
| `preferred_input_mode` | `TEXT` | `text` or `speech` |
| `ai_provider` | `TEXT` | Current/default provider |
| `created_at` | `TIMESTAMPTZ` | Audit field |
| `updated_at` | `TIMESTAMPTZ` | Audit field |

### `sessions`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `user_id` | `UUID` | FK -> `users.id` |
| `topic` | `TEXT` | Practice theme |
| `scenario` | `TEXT` | Daily journal / interview / work / topic drill |
| `input_mode` | `TEXT` | `text` or `speech` |
| `status` | `TEXT` | `active` / `completed` / `abandoned` |
| `started_at` | `TIMESTAMPTZ` | Session start |
| `ended_at` | `TIMESTAMPTZ` | Session end |
| `duration_seconds` | `INTEGER` | Total practice time |
| `confidence_score` | `INTEGER` | Summary score |
| `takeaway` | `TEXT` | Main sentence worth remembering |
| `transcript_summary` | `TEXT` | Optional short recap |

### `utterances`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `session_id` | `UUID` | FK -> `sessions.id` |
| `role` | `TEXT` | `coach` or `learner` |
| `input_mode` | `TEXT` | `text` or `speech` |
| `sequence_index` | `INTEGER` | Conversation ordering |
| `original_text` | `TEXT` | Raw text content |
| `normalized_text` | `TEXT` | Optional cleaned version |
| `audio_url` | `TEXT` | Optional audio asset |
| `created_at` | `TIMESTAMPTZ` | Audit field |

### `feedback_reports`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `session_id` | `UUID` | Unique FK -> `sessions.id` |
| `overall_score` | `INTEGER` | Overall feedback score |
| `strengths_json` | `JSONB` | What went well |
| `improvements_json` | `JSONB` | Improvement list |
| `focus_areas_json` | `JSONB` | Recurrent focus labels |
| `natural_rewrite` | `TEXT` | More natural expression |
| `sentence_to_remember` | `TEXT` | Review sentence |
| `fluency_note` | `TEXT` | Fluency-specific guidance |
| `grammar_note` | `TEXT` | Grammar-specific guidance |
| `vocabulary_note` | `TEXT` | Vocabulary-specific guidance |
| `created_at` | `TIMESTAMPTZ` | Audit field |

### `flashcards`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `session_id` | `UUID` | FK -> `sessions.id` |
| `front` | `TEXT` | Term or phrase |
| `back` | `TEXT` | Meaning/explanation |
| `example` | `TEXT` | Example sentence |
| `tip` | `TEXT` | Usage note |
| `review_state` | `TEXT` | New / learning / known |
| `created_at` | `TIMESTAMPTZ` | Audit field |

### `review_logs`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `user_id` | `UUID` | FK -> `users.id` |
| `flashcard_id` | `UUID` | FK -> `flashcards.id` |
| `result` | `TEXT` | Again / hard / good / easy |
| `reviewed_at` | `TIMESTAMPTZ` | Review timestamp |

### `learning_stats`
| Field | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` | Primary key |
| `user_id` | `UUID` | FK -> `users.id` |
| `stat_date` | `DATE` | One row per day |
| `total_minutes` | `INTEGER` | Daily total |
| `total_sessions` | `INTEGER` | Daily session count |
| `average_score` | `INTEGER` | Daily confidence average |
| `focus_areas_json` | `JSONB` | Daily recurring issues |
| `common_phrases_json` | `JSONB` | Useful repeated phrases |
| `created_at` | `TIMESTAMPTZ` | Audit field |

## 5. API design

### `POST /api/sessions`
Creates a new practice session.

Request:
```json
{
  "topic": "daily routines",
  "inputMode": "text"
}
```

### `POST /api/sessions/:sessionId/messages`
Adds a learner message and returns the updated transcript with the coach reply.

Request:
```json
{
  "text": "I usually practice English after dinner because it feels easier.",
  "inputMode": "text"
}
```

### `POST /api/sessions/:sessionId/complete`
Ends the session and generates feedback + flashcards.

### `GET /api/sessions/:sessionId`
Returns one completed session record.

### `GET /api/history`
Returns session summaries for the history page.

### `GET /api/stats`
Returns dashboard snapshot plus learning trend data.

## 6. Delivery plan

### P0
- Home page
- Practice flow
- Feedback report
- Flashcards
- History
- Mock AI service interface
- Route handlers

### P1
- Database persistence
- Real LLM provider
- Real speech-to-text and text-to-speech
- Flashcard review logs

### P2
- Smarter trend analysis
- Personalization by topic history
- Voice-first session UI
