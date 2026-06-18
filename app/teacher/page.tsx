"use client"

import Link from "next/link"
import {
  BookOpen,
  Users,
  TrendingUp,
  Zap,
  PlusCircle,
  ArrowUpRight,
  Clock,
  ChevronRight,
  Trophy,
  Activity,
  Search,
  Bell,
  MoreHorizontal,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { MOCK_QUIZZES, MOCK_ASSIGNMENTS, MOCK_STUDENTS } from "@/lib/quiz-utils"
import type { QuizStatus } from "@/lib/types"

// ─── Mock data pour les graphiques ───────────────────────────────────────────
const barData = [
  { name: "Mathématiques", score: 14.2, participants: 18 },
  { name: "Physique", score: 12.8, participants: 15 },
  { name: "Chimie", score: 15.5, participants: 22 },
  { name: "Biologie", score: 13.1, participants: 20 },
  { name: "Histoire", score: 16.0, participants: 12 },
  { name: "Géographie", score: 11.4, participants: 17 },
]

const pieData = [
  { name: "Actifs", value: 8, color: "#22C55E" },
  { name: "Expirés", value: 3, color: "#EF4444" },
  { name: "Brouillons", value: 4, color: "#F59E0B" },
  { name: "Terminés", value: 2, color: "#6366F1" },
]

const recentStudents = [
  { id: "s1", name: "Alice Martin", email: "alice@ecole.fr", quizCount: 5, lastSeen: "Il y a 2h",  score: 87, avatar: "AM" },
  { id: "s2", name: "Bruno Leclerc", email: "bruno@ecole.fr", quizCount: 3, lastSeen: "Il y a 5h",  score: 72, avatar: "BL" },
  { id: "s3", name: "Clara Dubois",  email: "clara@ecole.fr",  quizCount: 7, lastSeen: "Hier",       score: 94, avatar: "CD" },
  { id: "s4", name: "David Morel",   email: "david@ecole.fr",  quizCount: 2, lastSeen: "Il y a 2j",  score: 61, avatar: "DM" },
  { id: "s5", name: "Eva Bernard",   email: "eva@ecole.fr",    quizCount: 6, lastSeen: "Il y a 3j",  score: 78, avatar: "EB" },
]

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: QuizStatus }) {
  const map: Record<QuizStatus, string> = {
    "Actif":    "badge badge-active",
    "Expiré":   "badge badge-expired",
    "Brouillon":"badge badge-draft",
    "Terminé":  "badge badge-done",
  }
  return <span className={map[status] ?? "badge"}>{status}</span>
}

// ─── Score ring ───────────────────────────────────────────────────────────────
function ScoreRing({ value }: { value: number }) {
  const color = value >= 80 ? "#22C55E" : value >= 60 ? "#F59E0B" : "#EF4444"
  return (
    <span className="text-sm font-semibold" style={{ color }}>
      {value}%
    </span>
  )
}

// ─── Custom tooltip for bar chart ─────────────────────────────────────────────
function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-slate-800 mb-1">{label}</p>
      <p style={{ color: "#4F46E5" }}>Score moyen : <strong>{payload[0]?.value}/20</strong></p>
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  iconBg,
  iconColor,
  value,
  label,
  trend,
  trendUp,
  suffix = "",
}: {
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  value: number | string
  label: string
  trend: string
  trendUp: boolean
  suffix?: string
}) {
  return (
    <div className="stat-card animate-fade-in-up">
      <div className="flex items-start justify-between mb-4">
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
        <span
          className="text-xs font-medium px-2 py-1 rounded-full"
          style={{
            background: trendUp ? "#D1FAE5" : "#FEE2E2",
            color: trendUp ? "#065F46" : "#991B1B",
          }}
        >
          {trendUp ? "↑" : "↓"} {trend}
        </span>
      </div>
      <div className="stat-card-value">
        {value}
        {suffix && <span style={{ fontSize: "1rem", color: "#94A3B8", fontWeight: 400 }}>{suffix}</span>}
      </div>
      <div className="stat-card-label">{label}</div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function TeacherDashboard() {
  const quizzes = MOCK_QUIZZES.slice(0, 5)
  const totalAssigned = MOCK_ASSIGNMENTS.length
  const activeQuizzes = MOCK_QUIZZES.filter((q) => q.status === "Actif").length
  const totalStudents = MOCK_STUDENTS.length

  return (
    <>
      {/* ── Top bar ──────────────────────────────────────────── */}
      <header className="pt58-topbar">
        <div className="flex-1">
          <h1
            className="text-lg font-bold text-slate-900"
            style={{ fontFamily: "'Poppins', system-ui" }}
          >
            Tableau de bord
          </h1>
          <p className="text-xs text-slate-500">Lundi 16 juin 2026 — Bonjour, Prof. Dupont 👋</p>
        </div>
        {/* Search */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un quiz, étudiant…"
              className="pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all w-56"
            />
          </div>
          <button className="relative p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
            <Bell className="h-4 w-4 text-slate-600" />
            <span
              className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border-2 border-white"
              style={{ background: "#EF4444" }}
            />
          </button>
          <Link href="/teacher/quiz/new" className="btn-primary-gradient">
            <PlusCircle className="h-4 w-4" />
            Nouveau Quiz
          </Link>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="pt58-content">

        {/* ── Row 1 : 4 Stat cards ─────────────────────────── */}
        <div
          className="grid gap-6 mb-6"
          style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
        >
          <StatCard
            icon={<BookOpen className="h-5 w-5" />}
            iconBg="#EEF2FF"
            iconColor="#4F46E5"
            value={MOCK_QUIZZES.length}
            label="Quiz créés"
            trend="+2 ce mois"
            trendUp
          />
          <StatCard
            icon={<Users className="h-5 w-5" />}
            iconBg="#ECFEFF"
            iconColor="#06B6D4"
            value={totalStudents}
            label="Étudiants inscrits"
            trend="+2 cette semaine"
            trendUp
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            iconBg="#F5F3FF"
            iconColor="#8B5CF6"
            value={14.2}
            label="Moyenne globale"
            suffix="/20"
            trend="+0.4 pts"
            trendUp
          />
          <StatCard
            icon={<Zap className="h-5 w-5" />}
            iconBg="#F0FDF4"
            iconColor="#22C55E"
            value={activeQuizzes}
            label="Quiz actifs en cours"
            trend="−1 vs hier"
            trendUp={false}
          />
        </div>

        {/* ── Row 2 : 2 Charts ─────────────────────────────── */}
        <div
          className="grid gap-6 mb-6"
          style={{ gridTemplateColumns: "7fr 5fr" }}
        >
          {/* Bar chart */}
          <div
            className="bg-white rounded-2xl border p-6"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2
                  className="text-base font-semibold text-slate-900"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                >
                  Scores moyens par Quiz
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Note sur 20 · 6 derniers quiz</p>
              </div>
              <Activity className="h-4 w-4 text-slate-300" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 20]}
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="score" radius={[6, 6, 0, 0]} fill="url(#barGradient)" />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div
            className="bg-white rounded-2xl border p-6"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2
                  className="text-base font-semibold text-slate-900"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                >
                  Statut des Quiz
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Répartition actuelle</p>
              </div>
              <Trophy className="h-4 w-4 text-slate-300" />
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "12px", color: "#64748B" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Row 3 : 2 Tables ─────────────────────────────── */}
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: "7fr 5fr" }}
        >
          {/* Quiz récents */}
          <div
            className="bg-white rounded-2xl border overflow-hidden"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2
                className="text-base font-semibold text-slate-900"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                Quiz récents
              </h2>
              <Link
                href="/teacher/quizzes"
                className="text-xs font-medium flex items-center gap-1"
                style={{ color: "#4F46E5" }}
              >
                Voir tout <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Statut</th>
                  <th>Questions</th>
                  <th>Étudiants</th>
                  <th>Expire le</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz.id}>
                    <td>
                      <div className="font-medium text-slate-900 truncate max-w-[180px]">
                        {quiz.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {quiz.durationMinutes} min
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={quiz.status} />
                    </td>
                    <td className="text-slate-600">{quiz.questions.length}</td>
                    <td className="text-slate-600">
                      {MOCK_ASSIGNMENTS.filter((a) => a.quizId === quiz.id).length}
                    </td>
                    <td className="text-slate-500 text-sm">
                      {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </td>
                    <td>
                      <Link
                        href={`/teacher/quiz/${quiz.id}/results`}
                        className="flex items-center gap-1 text-xs font-medium transition-colors"
                        style={{ color: "#4F46E5" }}
                      >
                        Résultats <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Étudiants récents */}
          <div
            className="bg-white rounded-2xl border overflow-hidden"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2
                className="text-base font-semibold text-slate-900"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                Étudiants actifs
              </h2>
              <Link
                href="/teacher/students"
                className="text-xs font-medium flex items-center gap-1"
                style={{ color: "#4F46E5" }}
              >
                Voir tout <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y" style={{ borderColor: "#F1F5F9" }}>
              {recentStudents.map((s) => (
                <div key={s.id} className="flex items-center gap-3 px-6 py-3 hover:bg-slate-50 transition-colors">
                  <div
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{
                      background: `hsl(${s.id.charCodeAt(1) * 40}, 65%, 50%)`,
                    }}
                  >
                    {s.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{s.name}</p>
                    <p className="text-xs text-slate-400 truncate">{s.lastSeen} · {s.quizCount} quiz</p>
                  </div>
                  <ScoreRing value={s.score} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
