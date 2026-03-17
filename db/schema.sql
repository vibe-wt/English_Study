CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  display_name TEXT NOT NULL,
  native_language TEXT NOT NULL DEFAULT 'zh-CN',
  target_language TEXT NOT NULL DEFAULT 'en',
  preferred_input_mode TEXT NOT NULL DEFAULT 'text' CHECK (preferred_input_mode IN ('text', 'speech')),
  ai_provider TEXT NOT NULL DEFAULT 'mock',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  scenario TEXT NOT NULL DEFAULT 'daily-journal',
  input_mode TEXT NOT NULL DEFAULT 'text' CHECK (input_mode IN ('text', 'speech')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('active', 'completed', 'abandoned')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  confidence_score INTEGER NOT NULL DEFAULT 0,
  takeaway TEXT NOT NULL,
  transcript_summary TEXT
);

CREATE TABLE utterances (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('coach', 'learner')),
  input_mode TEXT NOT NULL DEFAULT 'text' CHECK (input_mode IN ('text', 'speech')),
  sequence_index INTEGER NOT NULL,
  original_text TEXT NOT NULL,
  normalized_text TEXT,
  audio_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE feedback_reports (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL,
  strengths_json JSONB NOT NULL,
  improvements_json JSONB NOT NULL,
  focus_areas_json JSONB NOT NULL,
  natural_rewrite TEXT NOT NULL,
  sentence_to_remember TEXT NOT NULL,
  fluency_note TEXT NOT NULL,
  grammar_note TEXT NOT NULL,
  vocabulary_note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE flashcards (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  example TEXT NOT NULL,
  tip TEXT NOT NULL,
  review_state TEXT NOT NULL DEFAULT 'new' CHECK (review_state IN ('new', 'learning', 'known')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE review_logs (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  flashcard_id UUID NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
  result TEXT NOT NULL CHECK (result IN ('again', 'hard', 'good', 'easy')),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE learning_stats (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stat_date DATE NOT NULL,
  total_minutes INTEGER NOT NULL DEFAULT 0,
  total_sessions INTEGER NOT NULL DEFAULT 0,
  average_score INTEGER NOT NULL DEFAULT 0,
  focus_areas_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_phrases_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, stat_date)
);

CREATE INDEX sessions_user_id_started_at_idx ON sessions (user_id, started_at DESC);
CREATE INDEX utterances_session_id_sequence_index_idx ON utterances (session_id, sequence_index);
CREATE INDEX flashcards_session_id_idx ON flashcards (session_id);
CREATE INDEX review_logs_user_id_reviewed_at_idx ON review_logs (user_id, reviewed_at DESC);
