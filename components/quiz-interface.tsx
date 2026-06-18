"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useApp, generateId } from "@/lib/app-context"
import { QuizSession } from "@/lib/types"
import { calculateScore } from "@/lib/quiz-utils"
import { saveResponse, loadResponses } from "@/lib/session-storage"
import { QuizTimer } from "@/components/quiz-timer"
import { quizAnswerSchema, type QuizAnswerFormValues } from "@/lib/schemas"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form"
import {
  Brain,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Clock,
  BookOpen,
  AlertTriangle,
  Flag,
} from "lucide-react"
import Link from "next/link"

interface QuizInterfaceProps {
  onComplete: (session: QuizSession) => void
}

export function QuizInterface({ onComplete }: QuizInterfaceProps) {
  const { user, currentQuiz, addSession, addResponse } = useApp()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [sessionId] = useState(() => generateId())
  const [timeUp, setTimeUp] = useState(false)
  const [answeredMap, setAnsweredMap] = useState<Record<number, boolean>>({})

  const form = useForm<QuizAnswerFormValues>({
    resolver: zodResolver(quizAnswerSchema),
    defaultValues: { selectedChoiceIndex: null },
  })

  if (!currentQuiz) return null

  const currentQuestion = currentQuiz.questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === currentQuiz.questions.length - 1
  const isFirstQuestion = currentQuestionIndex === 0
  const progress = ((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100
  const durationMinutes = currentQuiz.durationMinutes ?? 30
  const answeredCount = Object.values(answeredMap).filter(Boolean).length

  const finishQuiz = () => {
    const allResponses = loadResponses(sessionId)
    const score = calculateScore(allResponses, currentQuiz, currentQuiz.gradingSystem)
    const session: QuizSession = {
      id: sessionId,
      userId: user?.id || "student",
      quizId: currentQuiz.id,
      startedAt: new Date(),
      currentQuestionId: null,
      status: "termine",
      score,
    }
    addSession(session)
    onComplete(session)
  }

  const handleTimeUp = () => {
    setTimeUp(true)
    finishQuiz()
  }

  const handleNext = (data: QuizAnswerFormValues) => {
    if (data.selectedChoiceIndex === null || timeUp) return

    const selectedChoice = currentQuestion.choices[data.selectedChoiceIndex]
    const response = {
      id: generateId(),
      sessionId,
      questionId: currentQuestion.id,
      answerId: selectedChoice.id,
      answeredAt: new Date(),
    }
    saveResponse(response)
    addResponse(response)
    setAnsweredMap((prev) => ({ ...prev, [currentQuestionIndex]: true }))

    if (isLastQuestion) {
      finishQuiz()
    } else {
      setCurrentQuestionIndex((prev) => prev + 1)
      form.reset({ selectedChoiceIndex: null })
    }
  }

  const CHOICE_LETTERS = ["A", "B", "C", "D"]

  return (
    <div
      className="fixed inset-0 flex flex-col"
      style={{ background: "#F8FAFC", fontFamily: "'Inter', system-ui" }}
    >
      {/* ── Fixed header ──────────────────────────────────────────────────────── */}
      <header
        className="flex-shrink-0 border-b bg-white"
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
              style={{ background: "linear-gradient(135deg, #4F46E5, #7C3AED)" }}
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

          {/* Quiz title */}
          <div className="flex-1 min-w-0">
            <p
              className="font-semibold text-slate-900 truncate text-sm"
              style={{ fontFamily: "'Poppins', system-ui" }}
            >
              {currentQuiz.title}
            </p>
            <p className="text-xs text-slate-400">
              {currentQuiz.questions.length} questions ·{" "}
              Notation {currentQuiz.gradingSystem === "canadien" ? "Canadienne" : "Standard"}
            </p>
          </div>

          {/* Progress info */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <BookOpen className="h-4 w-4 text-slate-300" />
            <span className="text-sm font-medium text-slate-600">
              {answeredCount}/{currentQuiz.questions.length} répondues
            </span>
          </div>

          {/* Timer */}
          <div className="flex-shrink-0">
            <QuizTimer
              durationMinutes={durationMinutes}
              onTimeUp={handleTimeUp}
              className="w-40"
            />
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-slate-100">
          <div
            className="h-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #4F46E5 0%, #7C3AED 100%)",
            }}
          />
        </div>
      </header>

      {/* ── Main content ──────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div
          className="mx-auto px-8 py-8 flex gap-8"
          style={{ maxWidth: "1200px" }}
        >

          {/* ── Left: Question + Answers ───────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {/* Time-up alert */}
            {timeUp && (
              <div
                className="mb-6 flex items-center gap-3 rounded-2xl border px-5 py-4"
                style={{ background: "#FEF2F2", borderColor: "#FECACA" }}
              >
                <AlertTriangle className="h-5 w-5 flex-shrink-0" style={{ color: "#EF4444" }} />
                <p className="text-sm font-medium" style={{ color: "#991B1B" }}>
                  Le temps est écoulé. Vos réponses ont été soumises automatiquement.
                </p>
              </div>
            )}

            {/* Question card */}
            <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-100 mb-6">
              {/* Question header (gradient) */}
              <div
                className="px-8 py-7"
                style={{
                  background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ background: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.9)" }}
                  >
                    Question {currentQuestionIndex + 1} sur {currentQuiz.questions.length}
                  </span>
                  {currentQuestion.points && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.8)" }}
                    >
                      {currentQuestion.points} pt{currentQuestion.points > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                <h2
                  className="text-xl font-semibold text-white leading-relaxed"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                  dangerouslySetInnerHTML={{ __html: currentQuestion.text }}
                />
              </div>

              {/* Answers — 2×2 grid */}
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
                              {currentQuestion.choices.map((choice, index) => {
                                const isSelected = field.value === index
                                return (
                                  <button
                                    key={choice.id}
                                    type="button"
                                    disabled={timeUp}
                                    onClick={() => field.onChange(index)}
                                    className={`quiz-answer-btn ${isSelected ? "selected" : ""} ${timeUp ? "disabled opacity-60 cursor-not-allowed" : ""}`}
                                  >
                                    <span className="quiz-answer-letter">
                                      {CHOICE_LETTERS[index]}
                                    </span>
                                    <span className="text-sm leading-snug">
                                      {choice.text}
                                    </span>
                                    {isSelected && (
                                      <CheckCircle2
                                        className="h-4 w-4 flex-shrink-0 ml-auto"
                                        style={{ color: "#4F46E5" }}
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

                    {/* Navigation buttons */}
                    <div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={isFirstQuestion}
                        onClick={() => {
                          setCurrentQuestionIndex((prev) => prev - 1)
                          form.reset({ selectedChoiceIndex: null })
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Précédent
                      </button>
                      <button
                        type="submit"
                        disabled={form.watch("selectedChoiceIndex") === null || timeUp}
                        className="flex items-center gap-2 px-7 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        style={{
                          background:
                            "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
                          boxShadow: "0 4px 14px rgba(79,70,229,0.35)",
                        }}
                      >
                        {isLastQuestion ? (
                          <>
                            <Flag className="h-4 w-4" />
                            Terminer le quiz
                          </>
                        ) : (
                          <>
                            Question suivante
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

          {/* ── Right: Question mini-map sidebar ─────────────────────────────── */}
          <div className="w-60 flex-shrink-0">
            <div
              className="sticky top-8 bg-white rounded-2xl border p-5"
              style={{ borderColor: "#E2E8F0" }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                Navigation
              </h3>
              <div className="grid grid-cols-5 gap-2 mb-5">
                {currentQuiz.questions.map((_, idx) => {
                  const isCurrent = idx === currentQuestionIndex
                  const isAnswered = answeredMap[idx]
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentQuestionIndex(idx)
                        form.reset({ selectedChoiceIndex: null })
                      }}
                      className="aspect-square rounded-lg text-xs font-bold transition-all duration-150"
                      style={
                        isCurrent
                          ? {
                              background: "#4F46E5",
                              color: "white",
                              boxShadow: "0 2px 8px rgba(79,70,229,0.4)",
                            }
                          : isAnswered
                          ? {
                              background: "#D1FAE5",
                              color: "#065F46",
                            }
                          : {
                              background: "#F1F5F9",
                              color: "#94A3B8",
                            }
                      }
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded" style={{ background: "#4F46E5" }} />
                  <span>Question actuelle</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded" style={{ background: "#D1FAE5" }} />
                  <span>Répondue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded" style={{ background: "#F1F5F9" }} />
                  <span>Non répondue</span>
                </div>
              </div>

              {/* Progress summary */}
              <div
                className="mt-5 pt-4 border-t"
                style={{ borderColor: "#F1F5F9" }}
              >
                <div className="flex justify-between text-xs text-slate-500 mb-2">
                  <span>Progression</span>
                  <span className="font-semibold text-slate-700">
                    {answeredCount}/{currentQuiz.questions.length}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(answeredCount / currentQuiz.questions.length) * 100}%`,
                      background: "linear-gradient(90deg, #4F46E5, #7C3AED)",
                    }}
                  />
                </div>
              </div>

              {/* Timer info */}
              <div
                className="mt-4 flex items-center gap-2 text-xs text-slate-400"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{durationMinutes} min au total</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
