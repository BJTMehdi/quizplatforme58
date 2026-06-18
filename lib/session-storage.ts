import type { QuizSession, StudentResponse } from "@/lib/types"

const SESSION_KEY   = "quiz_session"
const RESPONSES_KEY = "quiz_responses"

/* ─── Sessions en cours ──────────────────────────────── */
export function loadSession(quizId: string, userId: string): QuizSession | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(`${SESSION_KEY}_${quizId}_${userId}`)
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as QuizSession
    return session.status === "en_cours" ? session : null
  } catch {
    return null
  }
}

export function saveSession(session: QuizSession): void {
  if (typeof window === "undefined") return
  localStorage.setItem(
    `${SESSION_KEY}_${session.quizId}_${session.userId}`,
    JSON.stringify(session)
  )
}

export function clearSession(quizId: string, userId: string): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(`${SESSION_KEY}_${quizId}_${userId}`)
}

/** Charge la session terminée (status = 'termine') pour un quiz donné */
export function loadFinishedSession(quizId: string, userId: string): QuizSession | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(`${SESSION_KEY}_${quizId}_${userId}`)
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as QuizSession
    return session.status === "termine" ? session : null
  } catch {
    return null
  }
}

/** Charge toutes les sessions terminées (scan de localStorage) */
export function loadAllFinishedSessions(): QuizSession[] {
  if (typeof window === "undefined") return []
  const sessions: QuizSession[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key?.startsWith(SESSION_KEY + "_")) continue
    const raw = localStorage.getItem(key)
    if (!raw) continue
    try {
      const session = JSON.parse(raw) as QuizSession
      if (session.status === "termine") sessions.push(session)
    } catch {
      /* skip */
    }
  }
  return sessions
}

/* ─── Réponses ───────────────────────────────────────── */
export function loadResponses(sessionId: string): StudentResponse[] {
  if (typeof window === "undefined") return []
  const raw = localStorage.getItem(`${RESPONSES_KEY}_${sessionId}`)
  if (!raw) return []
  try {
    return JSON.parse(raw) as StudentResponse[]
  } catch {
    return []
  }
}

export function saveResponse(response: StudentResponse): void {
  if (typeof window === "undefined") return
  const existing = loadResponses(response.sessionId)
  const updated  = [...existing.filter((r) => r.questionId !== response.questionId), response]
  localStorage.setItem(`${RESPONSES_KEY}_${response.sessionId}`, JSON.stringify(updated))
}
