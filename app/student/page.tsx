"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  BookOpen,
  TrendingUp,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Search,
  Bell,
  ChevronRight,
  Award,
  History,
  FileText,
  Activity,
  ArrowRight
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import {
  CURRENT_STUDENT_ID,
  getAssignedQuizzesForStudent,
  isQuizInactive,
  MOCK_ASSIGNMENTS,
  MOCK_QUIZZES,
} from "@/lib/quiz-utils"
import type { Quiz, QuizStatus } from "@/lib/types"

// ─── Mock data pour les graphiques ───────────────────────────────────────────
const barData = [
  { name: "Mathématiques", score: 14.5 },
  { name: "Physique", score: 12.0 },
  { name: "Chimie", score: 15.5 },
  { name: "Histoire", score: 13.0 },
  { name: "Géographie", score: 16.5 },
]

// ─── Composants réutilisables du design SaaS ─────────────────────────────────

function StatusBadge({ isCompleted }: { isCompleted: boolean }) {
  if (isCompleted) {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide uppercase border border-white/50 bg-emerald-50 text-emerald-700">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Terminé
      </span>
    )
  }
  return (
    <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide uppercase border border-white/50 bg-blue-50 text-blue-700">
      <Clock className="w-3 h-3 mr-1" />
      En attente
    </span>
  )
}

function ScoreBadge({ value }: { value: number }) {
  const colorClass = value >= 15 ? "text-emerald-600 bg-emerald-50" : value >= 10 ? "text-amber-600 bg-amber-50" : "text-rose-600 bg-rose-50"
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${colorClass}`}>
      {value}/20
    </span>
  )
}

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-3 text-sm">
      <p className="font-semibold text-slate-900 mb-1">{label}</p>
      <p className="text-slate-600 text-xs">Note : <strong className="text-blue-600">{payload[0]?.value}/20</strong></p>
    </div>
  )
}

function StatCard({
  icon: Icon,
  value,
  label,
  trend,
  trendUp,
  suffix = "",
}: {
  icon: React.ElementType
  value: number | string
  label: string
  trend: string
  trendUp: boolean
  suffix?: string
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wider">{label}</h3>
        <div className="p-2 rounded-md bg-slate-50 border border-slate-100 text-slate-400">
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
          {suffix && <span className="text-sm font-medium text-slate-500">{suffix}</span>}
        </div>
        <div className="mt-2 flex items-center gap-2 text-xs">
          <span className={`inline-flex items-center font-semibold px-1.5 py-0.5 rounded-md ${
            trendUp ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
          }`}>
            {trendUp ? "↑" : "↓"} {trend}
          </span>
          <span className="text-slate-400 font-medium">vs mois préc.</span>
        </div>
      </div>
    </div>
  )
}

export default function StudentDashboard() {
  const router = useRouter()

  const assignedQuizzes = getAssignedQuizzesForStudent(
    CURRENT_STUDENT_ID,
    MOCK_QUIZZES,
    MOCK_ASSIGNMENTS
  )
  const activeQuizzes   = assignedQuizzes.filter((q) => !isQuizInactive(q.status))
  const inactiveQuizzes = assignedQuizzes.filter((q) => isQuizInactive(q.status))

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Top bar ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Tableau de bord Étudiant</h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Lundi 16 juin 2026 — Bonjour, Sophie Martin</p>
        </div>
        {/* Actions */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              className="pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 focus:bg-white transition-all w-64"
            />
          </div>
          <button className="relative p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors">
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 border-2 border-white" />
          </button>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* ── Row 1 : 4 Stat cards ─────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={FileText}
            value={activeQuizzes.length}
            label="Évaluations à faire"
            trend="+1"
            trendUp={true}
          />
          <StatCard
            icon={CheckCircle2}
            value={inactiveQuizzes.length}
            label="Évaluations Terminées"
            trend="+3"
            trendUp={true}
          />
          <StatCard
            icon={TrendingUp}
            value={14.3}
            label="Moyenne Globale"
            suffix="/ 20"
            trend="+1.2"
            trendUp={true}
          />
          <StatCard
            icon={Clock}
            value={"1h 45m"}
            label="Temps Passé"
            trend="−10m"
            trendUp={false}
          />
        </div>

        {/* ── Row 2 : Chart & À Faire ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bar chart */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-base font-bold text-slate-900">Évolution de mes résultats</h2>
                <p className="text-sm text-slate-500 mt-1">Vos notes sur les 5 dernières évaluations</p>
              </div>
            </div>
            <div className="h-[260px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barSize={32} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "#64748B", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={10}
                  />
                  <YAxis
                    domain={[0, 20]}
                    tick={{ fontSize: 12, fill: "#64748B", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dx={-10}
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#F1F5F9" }} />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} fill="#2563EB" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Évaluations à faire (Liste type widget) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">À faire prochainement</h2>
                <p className="text-sm text-slate-500 mt-0.5">Vos évaluations en attente</p>
              </div>
            </div>
            <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
              {activeQuizzes.length === 0 ? (
                <div className="p-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-emerald-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-600">Vous êtes à jour !</p>
                  <p className="text-xs text-slate-400 mt-1">Aucune évaluation en attente.</p>
                </div>
              ) : (
                activeQuizzes.map((quiz) => (
                  <div key={quiz.id} className="p-5 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-slate-900 text-sm">{quiz.title}</div>
                      <StatusBadge isCompleted={false} />
                    </div>
                    <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mb-4">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {quiz.durationMinutes} min</span>
                      <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {quiz.questions.length} Qs</span>
                      <span className="flex items-center gap-1 text-orange-600">
                        <Calendar className="h-3.5 w-3.5" /> Expire le {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                      </span>
                    </div>
                    <button 
                      onClick={() => router.push(`/student/quiz/${quiz.id}`)}
                      className="w-full py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm rounded-lg shadow-sm transition-colors flex justify-center items-center gap-2"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Commencer l'évaluation
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* ── Row 3 : Historique Table ─────────────────────────────── */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">Historique des Évaluations</h2>
              <p className="text-sm text-slate-500 mt-0.5">Consultez vos derniers résultats</p>
            </div>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Titre de l'évaluation</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Note</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inactiveQuizzes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      <History className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-sm font-bold text-slate-600">Aucun historique</p>
                    </td>
                  </tr>
                ) : (
                  inactiveQuizzes.map((quiz, index) => {
                    // Mock score computation based on index
                    const score = 10 + (index % 10)
                    return (
                      <tr key={quiz.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900 truncate max-w-[250px]">{quiz.title}</div>
                          <div className="text-xs text-slate-500 mt-1">ID: {quiz.id.toUpperCase().substring(0, 6)}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-600 font-medium">
                            {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge isCompleted={true} />
                        </td>
                        <td className="px-6 py-4">
                          <ScoreBadge value={score} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link 
                            href={`/student/quiz/${quiz.id}/result`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          >
                            Détails
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  )
}
