"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Clock,
  Calendar,
  Users,
  GraduationCap,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { quizCreationSchema, type QuizCreationFormValues } from "@/lib/schemas"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { StudentAssignment } from "@/components/student-assignment"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

const defaultChoice = () => ({ text: "", isCorrect: false })
const defaultQuestion = () => ({
  text: "",
  choices: [
    defaultChoice(),
    defaultChoice(),
    defaultChoice(),
    { ...defaultChoice(), isCorrect: true },
  ],
})

const CHOICE_LETTERS = ["A", "B", "C", "D"]

/* ─── Question Card ──────────────────────────────────────────────────── */
function QuestionCard({
  qIndex,
  total,
  form,
  onRemove,
  onSetCorrect,
}: {
  qIndex: number
  total: number
  form: ReturnType<typeof useForm<QuizCreationFormValues>>
  onRemove: () => void
  onSetCorrect: (cIndex: number) => void
}) {
  const [collapsed, setCollapsed] = useState(false)
  const choices = form.watch(`questions.${qIndex}.choices`)
  const hasCorrect = choices?.some((c) => c.isCorrect)
  const questionText = form.watch(`questions.${qIndex}.text`)
  const isValid = questionText && questionText.length > 0 && hasCorrect

  return (
    <div
      className="bg-white rounded-2xl border overflow-hidden transition-all"
      style={{
        borderColor: isValid ? "#E2E8F0" : "#FECACA",
        borderLeft: `4px solid ${isValid ? "#4F46E5" : "#EF4444"}`,
      }}
    >
      {/* Question header */}
      <div
        className="flex items-center justify-between px-5 py-3 cursor-pointer"
        style={{ background: "#F8FAFC", borderBottom: collapsed ? "none" : "1px solid #F1F5F9" }}
        onClick={() => setCollapsed((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white flex-shrink-0"
            style={{ background: isValid ? "#4F46E5" : "#EF4444" }}
          >
            {qIndex + 1}
          </div>
          <span className="text-sm font-semibold text-slate-700 truncate max-w-xs">
            {questionText
              ? questionText.replace(/<[^>]+>/g, "").slice(0, 60) || `Question ${qIndex + 1}`
              : `Question ${qIndex + 1} — vide`}
          </span>
          {!isValid && (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: "#FEE2E2", color: "#991B1B" }}
            >
              Incomplet
            </span>
          )}
          {isValid && (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: "#D1FAE5", color: "#065F46" }}
            >
              ✓ OK
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {total > 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onRemove() }}
              className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
              title="Supprimer"
            >
              <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
            </button>
          )}
          {collapsed
            ? <ChevronDown className="h-4 w-4 text-slate-400" />
            : <ChevronUp className="h-4 w-4 text-slate-400" />
          }
        </div>
      </div>

      {/* Question body */}
      {!collapsed && (
        <div className="p-5">
          <FormField
            control={form.control}
            name={`questions.${qIndex}.text`}
            render={({ field: qField }) => (
              <FormItem className="mb-5">
                <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Énoncé de la question
                </FormLabel>
                <FormControl>
                  <RichTextEditor
                    value={qField.value}
                    onChange={qField.onChange}
                    placeholder="Saisissez l'énoncé de la question…"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Choices */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Réponses — cochez la bonne réponse
            </p>
            {[0, 1, 2, 3].map((cIndex) => {
              const isCorrect = form.watch(`questions.${qIndex}.choices.${cIndex}.isCorrect`)
              return (
                <div key={cIndex} className="flex items-center gap-3">
                  {/* Letter */}
                  <div
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-all"
                    style={{
                      background: isCorrect ? "#4F46E5" : "#F1F5F9",
                      color: isCorrect ? "white" : "#94A3B8",
                    }}
                  >
                    {CHOICE_LETTERS[cIndex]}
                  </div>

                  {/* Input */}
                  <FormField
                    control={form.control}
                    name={`questions.${qIndex}.choices.${cIndex}.text`}
                    render={({ field: cField }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <input
                            {...cField}
                            placeholder={`Réponse ${CHOICE_LETTERS[cIndex]}`}
                            className="w-full px-3 py-2 text-sm rounded-xl border outline-none transition-all"
                            style={{
                              borderColor: isCorrect ? "#C7D2FE" : "#E2E8F0",
                              background: isCorrect ? "#EEF2FF" : "#F8FAFC",
                              fontFamily: "'Inter', system-ui",
                            }}
                            onFocus={(e) => {
                              if (!isCorrect) e.target.style.borderColor = "#A5B4FC"
                            }}
                            onBlur={(e) => {
                              if (!isCorrect) e.target.style.borderColor = "#E2E8F0"
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Correct toggle */}
                  <button
                    type="button"
                    onClick={() => onSetCorrect(cIndex)}
                    className="flex-shrink-0 transition-all p-1"
                    title={isCorrect ? "Bonne réponse" : "Marquer comme bonne réponse"}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5" style={{ color: "#22C55E" }} />
                    ) : (
                      <div
                        className="h-5 w-5 rounded-full border-2"
                        style={{ borderColor: "#D1D5DB" }}
                      />
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Main Page ───────────────────────────────────────────────────────── */
export default function NewQuizPage() {
  const router = useRouter()

  const form = useForm<QuizCreationFormValues>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      title: "",
      description: "",
      durationMinutes: 30,
      expiresAt: "",
      gradingSystem: "standard",
      questionCount: 1,
      assignedStudentIds: [],
      questions: [defaultQuestion()],
    },
  })

  const questionCount = form.watch("questionCount")
  const gradingSystem = form.watch("gradingSystem")
  const assignedIds   = form.watch("assignedStudentIds")
  const questions     = form.watch("questions")

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "questions",
  })

  // Auto-generate questions
  useEffect(() => {
    const count = Math.max(1, Math.min(50, Number(questionCount) || 1))
    const current = form.getValues("questions")
    if (current.length < count) {
      for (let i = 0; i < count - current.length; i++) append(defaultQuestion())
    } else if (current.length > count) {
      replace(current.slice(0, count))
    }
  }, [questionCount, append, replace, form])

  const setCorrectChoice = (qIndex: number, cIndex: number) => {
    const q = form.getValues("questions")
    q[qIndex].choices.forEach((_, i) => {
      form.setValue(`questions.${qIndex}.choices.${i}.isCorrect`, i === cIndex)
    })
  }

  // Validation check
  const validationErrors: string[] = []
  if (!form.watch("title")) validationErrors.push("Titre manquant")
  if (!form.watch("expiresAt")) validationErrors.push("Date d'expiration manquante")
  if (assignedIds.length === 0) validationErrors.push("Aucun étudiant affecté")
  const incompleteQ = questions.filter(
    (q) => !q.text || !q.choices.some((c) => c.isCorrect)
  ).length
  if (incompleteQ > 0) validationErrors.push(`${incompleteQ} question(s) incomplète(s)`)

  const canPublish = validationErrors.length === 0

  const onSubmit = (data: QuizCreationFormValues) => {
    console.log("Quiz publié:", data)
    router.push("/teacher/quizzes")
  }

  return (
    <>
      {/* ── TopBar ───────────────────────────────────────────────── */}
      <header className="pt58-topbar">
        <Link
          href="/teacher/quizzes"
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mr-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-slate-900" style={{ fontFamily: "'Poppins', system-ui" }}>
            Créer un nouveau quiz
          </h1>
          <p className="text-xs text-slate-500">
            Affectation directe — sans code d&apos;accès
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Validation badge */}
          {canPublish ? (
            <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#15803D" }}>
              <CheckCircle2 className="h-4 w-4" />
              Prêt à publier
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <AlertCircle className="h-4 w-4" />
              {validationErrors.length} point{validationErrors.length > 1 ? "s" : ""} à corriger
            </div>
          )}
          <Form {...form}>
            <button
              type="button"
              onClick={form.handleSubmit(onSubmit)}
              disabled={!canPublish}
              className="btn-primary-gradient disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            >
              <Save className="h-4 w-4" />
              Publier le quiz
            </button>
          </Form>
        </div>
      </header>

      <main className="pt58-content">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-6">

            {/* ── LEFT — Configuration ─────────────────────────── */}
            <div className="w-80 flex-shrink-0 space-y-5">

              {/* General info card */}
              <div className="bg-white rounded-2xl border p-5" style={{ borderColor: "#E2E8F0" }}>
                <h2 className="text-sm font-semibold text-slate-700 mb-4" style={{ fontFamily: "'Poppins', system-ui" }}>
                  Informations générales
                </h2>

                {/* Title */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Titre</FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          placeholder="Évaluation de Mathématiques…"
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Description</FormLabel>
                      <FormControl>
                        <RichTextEditor
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Description optionnelle…"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Duration */}
                <FormField
                  control={form.control}
                  name="durationMinutes"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        Durée (minutes)
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="number"
                          min={5}
                          max={180}
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Expires at */}
                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        Date d&apos;expiration
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="datetime-local"
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all"
                        />
                      </FormControl>
                      <FormDescription className="text-[11px] text-slate-400">
                        Passage auto Actif → Terminé (RG-10)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Grading system */}
                <FormField
                  control={form.control}
                  name="gradingSystem"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5" />
                        Système de notation
                      </FormLabel>
                      <FormControl>
                        <div className="flex gap-2">
                          {(["standard", "canadien"] as const).map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => field.onChange(val)}
                              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all border"
                              style={
                                field.value === val
                                  ? { background: "#EEF2FF", color: "#4338CA", borderColor: "#C7D2FE" }
                                  : { background: "#F8FAFC", color: "#94A3B8", borderColor: "#E2E8F0" }
                              }
                            >
                              {val === "standard" ? "Standard" : "Canadien (−pts)"}
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      {gradingSystem === "canadien" && (
                        <FormDescription className="text-[11px] text-amber-600">
                          Mauvaise réponse = −0.25 pt (RG-11)
                        </FormDescription>
                      )}
                    </FormItem>
                  )}
                />

                {/* Question count */}
                <FormField
                  control={form.control}
                  name="questionCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" />
                        Générer N questions vides
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="number"
                          min={1}
                          max={50}
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Validation checklist */}
              <div
                className="bg-white rounded-2xl border p-5"
                style={{ borderColor: validationErrors.length === 0 ? "#BBF7D0" : "#E2E8F0" }}
              >
                <h2 className="text-sm font-semibold text-slate-700 mb-3" style={{ fontFamily: "'Poppins', system-ui" }}>
                  Vérification RG-12
                </h2>
                <div className="space-y-2">
                  {[
                    { label: "Titre renseigné", ok: !!form.watch("title") },
                    { label: "Date d'expiration définie", ok: !!form.watch("expiresAt") },
                    { label: "Au moins 1 étudiant affecté", ok: assignedIds.length > 0 },
                    { label: "Toutes les questions complètes", ok: incompleteQ === 0 },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-xs">
                      {item.ok ? (
                        <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" style={{ color: "#22C55E" }} />
                      ) : (
                        <div
                          className="h-3.5 w-3.5 rounded-full border-2 flex-shrink-0"
                          style={{ borderColor: "#D1D5DB" }}
                        />
                      )}
                      <span style={{ color: item.ok ? "#15803D" : "#94A3B8" }}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT — Questions + Assignment ──────────────────── */}
            <div className="flex-1 min-w-0 space-y-5">

              {/* Student assignment */}
              <div className="bg-white rounded-2xl border p-5" style={{ borderColor: "#E2E8F0" }}>
                <FormField
                  control={form.control}
                  name="assignedStudentIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <StudentAssignment
                          selectedIds={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Questions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: "'Poppins', system-ui" }}>
                      Questions ({fields.length})
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {fields.length - incompleteQ} complètes · {incompleteQ} à remplir
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      append(defaultQuestion())
                      form.setValue("questionCount", fields.length + 1)
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-indigo-300 text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Ajouter une question
                  </button>
                </div>

                <div className="space-y-3">
                  {fields.map((field, qIndex) => (
                    <QuestionCard
                      key={field.id}
                      qIndex={qIndex}
                      total={fields.length}
                      form={form}
                      onRemove={() => {
                        remove(qIndex)
                        form.setValue("questionCount", fields.length - 1)
                      }}
                      onSetCorrect={(cIndex) => setCorrectChoice(qIndex, cIndex)}
                    />
                  ))}
                </div>
              </div>
            </div>

          </form>
        </Form>
      </main>
    </>
  )
}
