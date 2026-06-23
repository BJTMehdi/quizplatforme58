"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { quizAnswerSchema, type QuizAnswerFormValues } from "@/lib/schemas"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { QuizTimer } from "@/components/quiz-timer"
import {
  canStudentAccessQuiz,
  calculateScore,
  CURRENT_STUDENT_ID,
  getResumeQuestionIndex,
  MOCK_ASSIGNMENTS,
  MOCK_QUIZZES,
} from "@/lib/quiz-utils"
import { generateId } from "@/lib/app-context"
import {
  loadSession,
  saveSession,
  saveResponse,
  loadResponses,
  clearSession,
  loadFinishedSession,
} from "@/lib/session-storage"
import type { Quiz, QuizSession } from "@/lib/types"
import {
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flag,
  AlertTriangle,
  BookOpen,
} from "lucide-react"
import Link from "next/link"

const CHOICE_LETTERS = ["A", "B", "C", "D"]

/* ─── Écran de chargement ────────────────────────────── */
function QuizSkeleton() {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#F8FAFC" }}>
      <div className="text-center">
        <div
          className="mx-auto h-12 w-12 rounded-xl flex items-center justify-center mb-4 animate-pulse"
          style={{ background: "linear-gradient(135deg, #2563EB, #7C3AED)" }}
        >
          <Brain className="h-6 w-6 text-white" />
        </div>
        <p className="text-slate-500 text-sm">Chargement du quiz…</p>
      </div>
    </div>
  )
}

/* ─── Page principale ────────────────────────────────── */
export default function QuizInterfacePage() {
  const router = useRouter()
  const params = useParams()
  const quizId = params.id as string

  const quiz = MOCK_QUIZZES.find((q) => q.id === quizId) as Quiz | undefined
  const [session, setSession] = useState<QuizSession | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [timeUp, setTimeUp] = useState(false)
  const [initialized, setInitialized] = useState(false)
  const [isBlocked, setIsBlocked] = useState(false)
  const [answeredIndices, setAnsweredIndices] = useState<Set<number>>(new Set())

  const form = useForm<QuizAnswerFormValues>({
    resolver: zodResolver(quizAnswerSchema),
    defaultValues: { selectedChoiceIndex: null },
  })

  /* ── Initialisation / reprise de session (RG-07) ─────── */
  useEffect(() => {
    if (!quiz) return
    if (!canStudentAccessQuiz(CURRENT_STUDENT_ID, quizId, MOCK_ASSIGNMENTS)) {
      router.push("/student")
      return
    }

    const finishedSession = loadFinishedSession(quizId, CURRENT_STUDENT_ID)
    if (finishedSession) {
      setIsBlocked(true)
      setInitialized(true)
      return
    }

    const existing = loadSession(quizId, CURRENT_STUDENT_ID)
    if (existing) {
      setSession(existing)
      const idx = getResumeQuestionIndex(existing, quiz)
      setCurrentQuestionIndex(idx)
      const responses = loadResponses(existing.id)
      const answered = new Set<number>()
      responses.forEach((r) => {
        const qIdx = quiz.questions.findIndex((q) => q.id === r.questionId)
        if (qIdx >= 0) answered.add(qIdx)
      })
      setAnsweredIndices(answered)
    } else {
      const newSession: QuizSession = {
        id: generateId(),
        userId: CURRENT_STUDENT_ID,
        quizId,
        startedAt: new Date(),
        currentQuestionId: quiz.questions[0]?.id ?? null,
        status: "en_cours",
        score: 0,
      }
      saveSession(newSession)
      setSession(newSession)
    }
    setInitialized(true)
  }, [quiz, quizId, router])

  if (!quiz || !initialized) return <QuizSkeleton />

  if (isBlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl p-10 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-amber-100">
            <AlertTriangle size={36} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-3 tracking-tight">Accès restreint</h1>
          <p className="text-slate-500 mb-8">
            Vous avez déjà complété cette évaluation. Vous ne pouvez pas la recommencer sans l'autorisation de votre enseignant.
          </p>
          <div className="flex gap-3">
            <Link 
              href={`/student/quiz/${quizId}/result`}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
            >
              Résultat
            </Link>
            <Link 
              href="/student"
              className="flex-1 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-colors"
            >
              Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!session) return <QuizSkeleton />

  const question        = quiz.questions[currentQuestionIndex]
  const totalQuestions  = quiz.questions.length
  const progress        = ((currentQuestionIndex + 1) / totalQuestions) * 100
  const isLastQuestion  = currentQuestionIndex === totalQuestions - 1

  /* ── Terminer le quiz ─────────────────────────────────── */
  const finishQuiz = () => {
    const allResponses = loadResponses(session.id)
    const score = calculateScore(allResponses, quiz, quiz.gradingSystem)
    const finished: QuizSession = {
      ...session,
      status: "termine",
      score,
      currentQuestionId: null,
    }
    saveSession(finished)
    clearSession(quizId, CURRENT_STUDENT_ID)
    router.push(`/student/quiz/${quizId}/result`)
  }

  const handleTimeUp = () => {
    setTimeUp(true)
    finishQuiz()
  }

  /* ── Soumettre une réponse (RG-08 — pas de bouton Précédent) ─ */
  const handleNext = (data: QuizAnswerFormValues) => {
    if (data.selectedChoiceIndex === null || timeUp) return
    const selectedChoice = question.choices[data.selectedChoiceIndex]

    // Auto-save immédiat (RG)
    saveResponse({
      id: generateId(),
      sessionId: session.id,
      questionId: question.id,
      answerId: selectedChoice.id,
      answeredAt: new Date(),
    })

    setAnsweredIndices((prev) => new Set([...prev, currentQuestionIndex]))

    if (isLastQuestion) {
      finishQuiz()
    } else {
      const nextIndex = currentQuestionIndex + 1
      const updatedSession: QuizSession = {
        ...session,
        currentQuestionId: quiz.questions[nextIndex].id,
      }
      saveSession(updatedSession)
      setSession(updatedSession)
      setCurrentQuestionIndex(nextIndex)
      form.reset({ selectedChoiceIndex: null })
    }
  }

  const selectedIndex = form.watch("selectedChoiceIndex")

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: "#F8FAFC", fontFamily: "'Inter', system-ui" }}
    >
      {/* ── En-tête fixe ───────────────────────────────────── */}
      <header
        className="flex-shrink-0 bg-white border-b"
        style={{ borderColor: "#E2E8F0", zIndex: 30 }}
      >
        <div
          className="mx-auto flex items-center gap-6 px-8 py-3"
          style={{ maxWidth: "1200px" }}
        >
          {/* Logo */}
          <Link href="/student" className="flex items-center gap-2 flex-shrink-0">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: "linear-gradient(135deg, #2563EB, #7C3AED)" }}
            >
              <Brain className="h-4 w-4 text-white" />
            </div>
            <span
              className="text-sm font-bold text-slate-800 hidden sm:block"
              style={{ fontFamily: "'Poppins', system-ui" }}
            >
              PT58 Quiz
            </span>
          </Link>

          {/* Titre du quiz */}
          <div className="flex-1 min-w-0">
            <p
              className="font-semibold text-slate-900 truncate text-sm"
              style={{ fontFamily: "'Poppins', system-ui" }}
            >
              {quiz.title}
            </p>
            <p className="text-xs text-slate-400">
              Notation {quiz.gradingSystem === "canadien" ? "Canadienne" : "Standard"} ·{" "}
              {totalQuestions} question{totalQuestions > 1 ? "s" : ""}
            </p>
          </div>

          {/* Compteur de réponses */}
          <div className="flex items-center gap-2 flex-shrink-0 text-sm text-slate-600">
            <BookOpen className="h-4 w-4 text-slate-300" />
            {answeredIndices.size}/{totalQuestions} répondues
          </div>

          {/* Timer */}
          <div className="flex-shrink-0">
            <QuizTimer
              durationMinutes={quiz.durationMinutes ?? 30}
              onTimeUp={handleTimeUp}
              className="w-40"
            />
          </div>
        </div>

        {/* Barre de progression */}
        <div className="h-1 bg-slate-100">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #2563EB 0%, #7C3AED 100%)",
            }}
          />
        </div>
      </header>

      {/* ── Contenu ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div
          className="mx-auto px-8 py-8 flex gap-8"
          style={{ maxWidth: "1200px" }}
        >

          {/* ── Question + Réponses ──────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Bannière temps écoulé */}
            {timeUp && (
              <div
                className="mb-5 flex items-center gap-3 rounded-2xl border px-5 py-4"
                style={{ background: "#FEF2F2", borderColor: "#FECACA" }}
              >
                <AlertTriangle className="h-5 w-5 flex-shrink-0" style={{ color: "#EF4444" }} />
                <p className="text-sm font-medium" style={{ color: "#991B1B" }}>
                  Temps écoulé — vos réponses ont été soumises automatiquement.
                </p>
              </div>
            )}

            {/* Carte question */}
            <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-100 mb-5">

              {/* En-tête gradient */}
              <div
                className="px-8 py-7"
                style={{ background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)" }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ background: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.9)" }}
                  >
                    Question {currentQuestionIndex + 1} sur {totalQuestions}
                  </span>
                  {question.points !== undefined && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)" }}
                    >
                      {question.points} pt{question.points > 1 ? "s" : ""}
                    </span>
                  )}
                  {quiz.gradingSystem === "canadien" && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: "rgba(239,68,68,0.25)", color: "#FCA5A5" }}
                    >
                      −{question.penaltyPoints} si faux
                    </span>
                  )}
                </div>
                <h2
                  className="text-xl font-semibold text-white leading-relaxed"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                  dangerouslySetInnerHTML={{ __html: question.text }}
                />
              </div>

              {/* Grille de réponses 2×2 */}
              <div className="bg-white p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleNext)}>
                    <FormField
                      control={form.control}
                      name="selectedChoiceIndex"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="grid grid-cols-2 gap-3">
                              {question.choices.map((choice, index) => {
                                const isSelected = field.value === index
                                return (
                                  <button
                                    key={choice.id}
                                    type="button"
                                    disabled={timeUp}
                                    onClick={() => field.onChange(index)}
                                    className={`quiz-answer-btn ${isSelected ? "selected" : ""}`}
                                    style={timeUp ? { opacity: 0.6, cursor: "not-allowed" } : undefined}
                                  >
                                    <span className="quiz-answer-letter">
                                      {CHOICE_LETTERS[index]}
                                    </span>
                                    <span className="flex-1 text-sm text-left leading-snug">
                                      {choice.text}
                                    </span>
                                    {isSelected && (
                                      <CheckCircle2
                                        className="h-4 w-4 flex-shrink-0 ml-auto"
                                        style={{ color: "#2563EB" }}
                                      />
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs text-red-500 mt-2" />
                        </FormItem>
                      )}
                    />

                    {/* ── Bouton Valider et continuer (RG-08 : unidirectionnel) ── */}
                    <div className="flex justify-end mt-6 pt-5 border-t border-slate-100">
                      <button
                        type="submit"
                        disabled={selectedIndex === null || timeUp}
                        className="flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        style={{
                          background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
                          boxShadow: selectedIndex !== null ? "0 4px 14px rgba(37,99,235,0.35)" : undefined,
                          fontFamily: "'Poppins', system-ui",
                        }}
                      >
                        {isLastQuestion ? (
                          <>
                            <Flag className="h-4 w-4" />
                            Terminer l&apos;évaluation
                          </>
                        ) : (
                          <>
                            Valider et continuer
                            <ChevronRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </Form>
              </div>
            </div>
          </div>

          {/* ── Mini-plan de navigation ──────────────────────── */}
          <div className="w-56 flex-shrink-0">
            <div
              className="sticky top-8 bg-white rounded-2xl border p-4"
              style={{ borderColor: "#E2E8F0" }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                Navigation
              </h3>

              {/* Grille de questions */}
              <div className="grid grid-cols-5 gap-1.5 mb-5">
                {quiz.questions.map((_, idx) => {
                  const isCurrent  = idx === currentQuestionIndex
                  const isAnswered = answeredIndices.has(idx)
                  return (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg flex items-center justify-center text-[11px] font-bold"
                      style={
                        isCurrent
                          ? { background: "#2563EB", color: "white", boxShadow: "0 2px 6px rgba(37,99,235,0.4)" }
                          : isAnswered
                          ? { background: "#D1FAE5", color: "#065F46" }
                          : { background: "#F1F5F9", color: "#94A3B8" }
                      }
                    >
                      {idx + 1}
                    </div>
                  )
                })}
              </div>

              {/* Légende */}
              <div className="space-y-1.5 text-[11px] text-slate-400 mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded" style={{ background: "#2563EB" }} />
                  <span>En cours</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded" style={{ background: "#D1FAE5" }} />
                  <span>Validée</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded" style={{ background: "#F1F5F9" }} />
                  <span>Non répondue</span>
                </div>
              </div>

              {/* Barre de progression mini */}
              <div className="pt-4 border-t" style={{ borderColor: "#F1F5F9" }}>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
                  <span>Progression</span>
                  <span className="font-semibold text-slate-600">
                    {answeredIndices.size}/{totalQuestions}
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(answeredIndices.size / totalQuestions) * 100}%`,
                      background: "linear-gradient(90deg, #2563EB, #7C3AED)",
                    }}
                  />
                </div>
              </div>

              {/* Info durée */}
              <div className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="h-3 w-3" />
                <span>{quiz.durationMinutes} min au total</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
