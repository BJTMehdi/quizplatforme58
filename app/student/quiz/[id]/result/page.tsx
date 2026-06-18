"use client"

import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { FinalScorePage } from "@/components/final-score-page"
import { MOCK_QUIZZES } from "@/lib/quiz-utils"
import { loadAllFinishedSessions } from "@/lib/session-storage"
import type { QuizSession } from "@/lib/types"

export default function QuizResultPage() {
  const router = useRouter()
  const params = useParams()
  const quizId = params.id as string
  const [session, setSession] = useState<QuizSession | null>(null)

  const quiz = MOCK_QUIZZES.find((q) => q.id === quizId)

  useEffect(() => {
    if (!quiz) { router.push("/student"); return }
    // Chercher la session terminée la plus récente pour ce quiz
    const all = loadAllFinishedSessions()
    const forThisQuiz = all.filter((s) => s.quizId === quizId && s.status === "termine")
    if (forThisQuiz.length === 0) {
      // Pas de session → session par défaut (fallback)
      setSession({
        id: "fallback",
        userId: "s1",
        quizId,
        startedAt: new Date(),
        currentQuestionId: null,
        status: "termine",
        score: 0,
      })
    } else {
      // Prendre la plus récente
      const latest = forThisQuiz.sort(
        (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      )[0]
      setSession(latest)
    }
  }, [quiz, quizId, router])

  if (!quiz || !session) return null

  const totalPoints = quiz.questions.reduce((sum, q) => sum + (q.points ?? 1), 0)

  return (
    <FinalScorePage
      session={session}
      totalQuestions={quiz.questions.length}
      totalPoints={totalPoints}
      onBackToHome={() => router.push("/student")}
    />
  )
}
