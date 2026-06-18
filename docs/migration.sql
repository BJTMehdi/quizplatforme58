-- ================================================================
-- Migration SQL — Plateforme de Quiz Scolaire (PT58)
-- Version : 2.0 — Sans code d'accès, affectation nominative
-- Compatible : PostgreSQL 14+
-- ================================================================

-- TYPES ENUM
CREATE TYPE "UserRole"      AS ENUM ('enseignant', 'etudiant');
CREATE TYPE "QuizStatus"    AS ENUM ('Actif', 'Brouillon', 'Termine', 'Expire');
CREATE TYPE "GradingSystem" AS ENUM ('standard', 'canadien');
CREATE TYPE "SessionStatus" AS ENUM ('en_cours', 'termine');

-- ────────────────────────────────────────────
-- UTILISATEURS
-- ────────────────────────────────────────────
CREATE TABLE "users" (
  "id"         TEXT         NOT NULL,
  "email"      TEXT         NOT NULL,
  "name"       TEXT         NOT NULL,
  "password"   TEXT         NOT NULL,      -- Hashé avec bcrypt
  "role"       "UserRole"   NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users" ("email");

-- ────────────────────────────────────────────
-- QUIZ (sans access_code)
-- ────────────────────────────────────────────
CREATE TABLE "quizzes" (
  "id"               TEXT            NOT NULL,
  "title"            TEXT            NOT NULL,
  "description"      TEXT,                       -- HTML (Rich Text Editor)
  "status"           "QuizStatus"    NOT NULL DEFAULT 'Brouillon',
  "duration_minutes" INTEGER         NOT NULL,   -- en minutes
  "expires_at"       TIMESTAMP(3)    NOT NULL,   -- RG-10 : auto-passage → Terminé
  "grading_system"   "GradingSystem" NOT NULL DEFAULT 'standard',
  "teacher_id"       TEXT            NOT NULL,
  "created_at"       TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at"       TIMESTAMP(3)    NOT NULL,

  CONSTRAINT "quizzes_pkey"      PRIMARY KEY ("id"),
  CONSTRAINT "quizzes_teacher_fk" FOREIGN KEY ("teacher_id") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ────────────────────────────────────────────
-- QUESTIONS
-- ────────────────────────────────────────────
CREATE TABLE "questions" (
  "id"            TEXT         NOT NULL,
  "text"          TEXT         NOT NULL,     -- HTML (RG-12 : non vide à la publication)
  "points"        DOUBLE PRECISION NOT NULL DEFAULT 1,
  "penalty_points" DOUBLE PRECISION NOT NULL DEFAULT 0.25,  -- RG-11
  "order"         INTEGER      NOT NULL DEFAULT 0,
  "quiz_id"       TEXT         NOT NULL,

  CONSTRAINT "questions_pkey"   PRIMARY KEY ("id"),
  CONSTRAINT "questions_quiz_fk" FOREIGN KEY ("quiz_id") REFERENCES "quizzes"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- ────────────────────────────────────────────
-- CHOIX DE RÉPONSE
-- ────────────────────────────────────────────
CREATE TABLE "choices" (
  "id"          TEXT    NOT NULL,
  "text"        TEXT    NOT NULL,               -- RG-12 : non vide
  "is_correct"  BOOLEAN NOT NULL DEFAULT FALSE,
  "order"       INTEGER NOT NULL DEFAULT 0,
  "question_id" TEXT    NOT NULL,

  CONSTRAINT "choices_pkey"       PRIMARY KEY ("id"),
  CONSTRAINT "choices_question_fk" FOREIGN KEY ("question_id") REFERENCES "questions"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- ────────────────────────────────────────────
-- AFFECTATION NOMINATIVE
-- Remplace entièrement le système access_code
-- RG-05 : seuls les étudiants affectés voient le quiz
-- ────────────────────────────────────────────
CREATE TABLE "quiz_assignments" (
  "id"          TEXT         NOT NULL,
  "quiz_id"     TEXT         NOT NULL,
  "student_id"  TEXT         NOT NULL,
  "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "quiz_assignments_pkey"      PRIMARY KEY ("id"),
  CONSTRAINT "quiz_assignments_quiz_fk"   FOREIGN KEY ("quiz_id")    REFERENCES "quizzes"("id")  ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "quiz_assignments_student_fk" FOREIGN KEY ("student_id") REFERENCES "users"("id")   ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "quiz_assignments_unique"    UNIQUE ("quiz_id", "student_id")
);

-- ────────────────────────────────────────────
-- SESSION DE QUIZ
-- Remplace l'ancienne table "results"
-- RG-07 : current_question_id permet la reprise
-- ────────────────────────────────────────────
CREATE TABLE "quiz_sessions" (
  "id"                  TEXT            NOT NULL,
  "status"              "SessionStatus" NOT NULL DEFAULT 'en_cours',
  "score"               DOUBLE PRECISION NOT NULL DEFAULT 0,
  "started_at"          TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finished_at"         TIMESTAMP(3),
  "current_question_id" TEXT,                   -- RG-07 : reprise de session
  "student_id"          TEXT            NOT NULL,
  "quiz_id"             TEXT            NOT NULL,

  CONSTRAINT "quiz_sessions_pkey"      PRIMARY KEY ("id"),
  CONSTRAINT "quiz_sessions_student_fk" FOREIGN KEY ("student_id") REFERENCES "users"("id")   ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "quiz_sessions_quiz_fk"   FOREIGN KEY ("quiz_id")    REFERENCES "quizzes"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "quiz_sessions_unique"    UNIQUE ("student_id", "quiz_id")
);

-- ────────────────────────────────────────────
-- RÉPONSES ÉTUDIANT
-- Auto-save immédiat à chaque réponse (RG)
-- ────────────────────────────────────────────
CREATE TABLE "student_responses" (
  "id"          TEXT         NOT NULL,
  "session_id"  TEXT         NOT NULL,
  "question_id" TEXT         NOT NULL,
  "choice_id"   TEXT         NOT NULL,
  "answered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "student_responses_pkey"       PRIMARY KEY ("id"),
  CONSTRAINT "student_responses_session_fk"  FOREIGN KEY ("session_id")  REFERENCES "quiz_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "student_responses_question_fk" FOREIGN KEY ("question_id") REFERENCES "questions"("id")     ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "student_responses_choice_fk"   FOREIGN KEY ("choice_id")   REFERENCES "choices"("id")       ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "student_responses_unique"      UNIQUE ("session_id", "question_id")
);

-- ────────────────────────────────────────────
-- INDEX DE PERFORMANCE
-- ────────────────────────────────────────────
CREATE INDEX "quizzes_teacher_id_idx"           ON "quizzes"           ("teacher_id");
CREATE INDEX "quizzes_status_idx"               ON "quizzes"           ("status");
CREATE INDEX "quizzes_expires_at_idx"           ON "quizzes"           ("expires_at");  -- RG-10
CREATE INDEX "questions_quiz_id_idx"            ON "questions"         ("quiz_id");
CREATE INDEX "choices_question_id_idx"          ON "choices"           ("question_id");
CREATE INDEX "quiz_assignments_student_id_idx"  ON "quiz_assignments"  ("student_id");
CREATE INDEX "quiz_assignments_quiz_id_idx"     ON "quiz_assignments"  ("quiz_id");
CREATE INDEX "quiz_sessions_student_id_idx"     ON "quiz_sessions"     ("student_id");
CREATE INDEX "quiz_sessions_quiz_id_idx"        ON "quiz_sessions"     ("quiz_id");
CREATE INDEX "student_responses_session_id_idx" ON "student_responses" ("session_id");

-- ────────────────────────────────────────────
-- TRIGGERS — RG-10 : Passage automatique Actif → Terminé
-- (Alternative : vérification cron côté serveur)
-- ────────────────────────────────────────────
-- CREATE OR REPLACE FUNCTION update_expired_quizzes()
-- RETURNS VOID AS $$
--   UPDATE quizzes
--   SET status = 'Expire', updated_at = NOW()
--   WHERE status = 'Actif' AND expires_at < NOW();
-- $$ LANGUAGE SQL;
-- 
-- Appel recommandé via un job cron (ex: pg_cron) :
-- SELECT cron.schedule('check-expired-quizzes', '*/5 * * * *', 'SELECT update_expired_quizzes()');
