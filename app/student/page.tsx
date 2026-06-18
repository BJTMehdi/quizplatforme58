"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Search, Bell, History, Clock, CheckCircle2, PlayCircle,
  TrendingUp, BookOpen, Trophy, Calendar, Zap,
} from "lucide-react"
import {
  CURRENT_STUDENT_ID,
  getAssignedQuizzesForStudent,
  isQuizInactive,
  MOCK_ASSIGNMENTS,
  MOCK_QUIZZES,
} from "@/lib/quiz-utils"
import type { Quiz, QuizStatus } from "@/lib/types"

/* ─────────────────────────────────────────────
   DONNÉES CALCULÉES
───────────────────────────────────────────── */
const assignedQuizzes = getAssignedQuizzesForStudent(
  CURRENT_STUDENT_ID,
  MOCK_QUIZZES,
  MOCK_ASSIGNMENTS
)
const activeQuizzes   = assignedQuizzes.filter((q) => !isQuizInactive(q.status))
const inactiveQuizzes = assignedQuizzes.filter((q) => isQuizInactive(q.status))

/* ─────────────────────────────────────────────
   COMPOSANTS LOCAUX
───────────────────────────────────────────── */
function StatCard({
  icon,
  iconBg,
  iconColor,
  value,
  label,
  sub,
}: {
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  value: number | string
  label: string
  sub?: string
}) {
  return (
    <div className="stat-card animate-fade-in-up">
      <div className="flex items-start justify-between mb-4">
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {sub && (
        <div className="stat-card-trend up" style={{ marginTop: 6 }}>
          {sub}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: QuizStatus }) {
  const map: Record<QuizStatus, { bg: string; color: string; label: string }> = {
    Actif:    { bg: "#D1FAE5", color: "#065F46", label: "Actif" },
    Expiré:   { bg: "#FEE2E2", color: "#991B1B", label: "Expiré" },
    Brouillon:{ bg: "#FEF3C7", color: "#92400E", label: "Brouillon" },
    Terminé:  { bg: "#E0E7FF", color: "#3730A3", label: "Terminé" },
  }
  const s = map[status] ?? map["Actif"]
  return (
    <span
      className="badge"
      style={{ background: s.bg, color: s.color }}
    >
      {s.label}
    </span>
  )
}

/* ─────────────────────────────────────────────
   CARTE QUIZ
───────────────────────────────────────────── */
function QuizCard({
  quiz,
  onStart,
  disabled,
}: {
  quiz: Quiz
  onStart?: () => void
  disabled?: boolean
}) {
  const inactive = isQuizInactive(quiz.status)

  return (
    <div
      className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 ${inactive ? "grayscale opacity-70" : "hover:shadow-lg hover:-translate-y-0.5"}`}
      style={{ borderColor: "#E2E8F0" }}
    >
      {/* En-tête coloré */}
      <div
        className="h-2"
        style={{
          background: inactive
            ? "#CBD5E1"
            : "linear-gradient(90deg, #2563EB 0%, #8B5CF6 100%)",
        }}
      />

      <div className="p-5">
        {/* Titre + statut */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3
            className="text-sm font-bold text-slate-900 leading-snug line-clamp-2"
            style={{ fontFamily: "'Poppins', system-ui" }}
          >
            {quiz.title}
          </h3>
          <StatusBadge status={quiz.status} />
        </div>

        {/* Méta-données */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={12} style={{ color: "#64748B", flexShrink: 0 }} />
            <span>{quiz.durationMinutes} min</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen size={12} style={{ color: "#64748B", flexShrink: 0 }} />
            <span>{quiz.questions.length} question{quiz.questions.length > 1 ? "s" : ""}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar size={12} style={{ color: "#64748B", flexShrink: 0 }} />
            <span>
              Expire le{" "}
              {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Zap size={12} style={{ color: "#64748B", flexShrink: 0 }} />
            <span>
              Notation {quiz.gradingSystem === "canadien" ? "Canadienne (−pts)" : "Standard"}
            </span>
          </div>
        </div>

        {/* Bouton */}
        {!disabled && !inactive ? (
          <button
            onClick={onStart}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
              boxShadow: "0 2px 10px rgba(37,99,235,0.3)",
              fontFamily: "'Poppins', system-ui",
            }}
          >
            <PlayCircle size={15} />
            Commencer le quiz
          </button>
        ) : (
          <div
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-slate-400"
            style={{ background: "#F1F5F9" }}
          >
            <CheckCircle2 size={15} />
            {quiz.status === "Terminé" ? "Quiz terminé" : "Accès expiré"}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   PAGE PRINCIPALE
───────────────────────────────────────────── */
export default function StudentHomePage() {
  const router = useRouter()

  return (
    <>
      {/* ── Barre supérieure ────────────────────────────────── */}
      <header className="pt58-topbar">
        <div className="flex-1">
          <h1
            className="text-lg font-bold text-slate-900"
            style={{ fontFamily: "'Poppins', system-ui" }}
          >
            Mon tableau de bord
          </h1>
          <p className="text-xs text-slate-500">
            {activeQuizzes.length > 0
              ? `${activeQuizzes.length} quiz disponible${activeQuizzes.length > 1 ? "s" : ""} — bonne chance !`
              : "Aucun quiz actif pour le moment."}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un quiz…"
              className="pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all w-52"
            />
          </div>
          <button className="relative p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
            <Bell className="h-4 w-4 text-slate-600" />
          </button>
          <Link
            href="/student/results"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <History className="h-4 w-4" />
            Mes résultats
          </Link>
        </div>
      </header>

      <main className="pt58-content">

        {/* ── Cartes de statistiques ──────────────────────── */}
        <div className="grid gap-5 mb-8" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <StatCard
            icon={<BookOpen className="h-5 w-5" />}
            iconBg="#EEF2FF"
            iconColor="#4F46E5"
            value={assignedQuizzes.length}
            label="Quiz assignés"
            sub="Affectation nominative directe"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            iconBg="#F0FDF4"
            iconColor="#22C55E"
            value={inactiveQuizzes.length}
            label="Quiz terminés"
            sub={`${activeQuizzes.length} en attente`}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            iconBg="#F5F3FF"
            iconColor="#8B5CF6"
            value="—"
            label="Score moyen"
            sub="Aucune donnée encore"
          />
        </div>

        {/* ── Quiz disponibles (actifs) ────────────────────── */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2
                className="text-base font-semibold text-slate-900"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                Quiz disponibles
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Affectation directe et nominative — aucun code requis
              </p>
            </div>
            {activeQuizzes.length > 0 && (
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: "#D1FAE5", color: "#065F46" }}
              >
                {activeQuizzes.length} actif{activeQuizzes.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {activeQuizzes.length === 0 ? (
            <div
              className="bg-white rounded-2xl border flex flex-col items-center justify-center py-16 text-center"
              style={{ borderColor: "#E2E8F0" }}
            >
              <PlayCircle className="h-10 w-10 text-slate-200 mb-3" />
              <p className="text-sm font-semibold text-slate-500">Aucun quiz disponible</p>
              <p className="text-xs text-slate-400 mt-1">
                Votre enseignant vous affectera des quiz ici. Revenez plus tard.
              </p>
            </div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {activeQuizzes.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onStart={() => router.push(`/quiz/${quiz.id}`)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Quiz terminés / expirés (grayscale) ─────────── */}
        {inactiveQuizzes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2
                  className="text-base font-semibold text-slate-900"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                >
                  Terminés et expirés
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ces quiz ne sont plus accessibles
                </p>
              </div>
              <Trophy className="h-4 w-4 text-slate-300" />
            </div>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {inactiveQuizzes.map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} disabled />
              ))}
            </div>
          </section>
        )}

      </main>
    </>
  )
}
