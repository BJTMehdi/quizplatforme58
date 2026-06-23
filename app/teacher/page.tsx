"use client"

import Link from "next/link"
import {
  BookOpen,
  Users,
  TrendingUp,
  Activity,
  Plus,
  ArrowRight,
  Clock,
  ChevronRight,
  Search,
  Bell,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  GraduationCap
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
  { name: "Actifs", value: 8, color: "#10B981" },     // Emerald 500
  { name: "Expirés", value: 3, color: "#F43F5E" },    // Rose 500
  { name: "Brouillons", value: 4, color: "#F59E0B" }, // Amber 500
  { name: "Terminés", value: 2, color: "#3B82F6" },   // Blue 500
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
  const map: Record<QuizStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    "Actif":    { bg: "bg-emerald-50", text: "text-emerald-700", icon: <CheckCircle2 className="w-3 h-3 mr-1" /> },
    "Expiré":   { bg: "bg-rose-50", text: "text-rose-700", icon: <AlertCircle className="w-3 h-3 mr-1" /> },
    "Brouillon":{ bg: "bg-amber-50", text: "text-amber-700", icon: <FileEdit className="w-3 h-3 mr-1" /> },
    "Terminé":  { bg: "bg-blue-50", text: "text-blue-700", icon: <BookOpen className="w-3 h-3 mr-1" /> },
  }
  const config = map[status] || map["Actif"]
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold tracking-wide uppercase border border-white/50 ${config.bg} ${config.text}`}>
      {config.icon}
      {status}
    </span>
  )
}

// ─── Score ring ───────────────────────────────────────────────────────────────
function ScoreBadge({ value }: { value: number }) {
  const colorClass = value >= 80 ? "text-emerald-600 bg-emerald-50" : value >= 60 ? "text-amber-600 bg-amber-50" : "text-rose-600 bg-rose-50"
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${colorClass}`}>
      {value}%
    </span>
  )
}

// ─── Custom tooltip for bar chart ─────────────────────────────────────────────
function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-3 text-sm">
      <p className="font-semibold text-slate-900 mb-1">{label}</p>
      <p className="text-slate-600 text-xs">Moyenne : <strong className="text-blue-600">{payload[0]?.value}/20</strong></p>
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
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

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function TeacherDashboard() {
  const quizzes = MOCK_QUIZZES.slice(0, 5)
  const activeQuizzes = MOCK_QUIZZES.filter((q) => q.status === "Actif").length
  const totalStudents = MOCK_STUDENTS.length

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Top bar ──────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Lundi 16 juin 2026 — Bonjour, Prof. Dupont</p>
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
          <Link 
            href="/teacher/quiz/new" 
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nouveau Quiz
          </Link>
        </div>
      </header>

      {/* ── Content ──────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* ── Row 1 : 4 Stat cards ─────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={BookOpen}
            value={MOCK_QUIZZES.length}
            label="Quiz Créés"
            trend="+2"
            trendUp={true}
          />
          <StatCard
            icon={GraduationCap}
            value={totalStudents}
            label="Étudiants Inscrits"
            trend="+5"
            trendUp={true}
          />
          <StatCard
            icon={TrendingUp}
            value={14.2}
            label="Moyenne Globale"
            suffix="/ 20"
            trend="+0.4"
            trendUp={true}
          />
          <StatCard
            icon={Activity}
            value={activeQuizzes}
            label="Quiz Actifs"
            trend="−1"
            trendUp={false}
          />
        </div>

        {/* ── Row 2 : 2 Charts ─────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bar chart */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-base font-bold text-slate-900">Scores moyens par Quiz</h2>
                <p className="text-sm text-slate-500 mt-1">Note sur 20 pour les 6 dernières évaluations</p>
              </div>
            </div>
            <div className="h-[260px] w-full">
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
                  {/* Clean solid color bar with rounded top corners */}
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pie chart */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="mb-6">
              <h2 className="text-base font-bold text-slate-900">Répartition des Quiz</h2>
              <p className="text-sm text-slate-500 mt-1">Statut de l'ensemble de vos quiz</p>
            </div>
            <div className="flex-1 flex items-center justify-center min-h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "13px", fontWeight: 500, color: "#475569", paddingTop: "20px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ── Row 3 : 2 Tables ─────────────────────────────── */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          
          {/* Quiz récents */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">Quiz Récents</h2>
                <p className="text-sm text-slate-500 mt-0.5">Dernières évaluations créées</p>
              </div>
              <Link href="/teacher/quizzes" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
                Voir tout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-200">
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Titre</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Détails</th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quizzes.map((quiz) => (
                    <tr key={quiz.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 truncate max-w-[180px]">{quiz.title}</div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {quiz.durationMinutes} min
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={quiz.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-600 font-medium">
                          {quiz.questions.length} questions
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {MOCK_ASSIGNMENTS.filter((a) => a.quizId === quiz.id).length} étudiants
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          href={`/teacher/quiz/${quiz.id}/results`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                        >
                          Gérer
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Étudiants actifs */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">Activité des Étudiants</h2>
                <p className="text-sm text-slate-500 mt-0.5">Dernières connexions et progrès</p>
              </div>
              <Link href="/teacher/students" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
                Voir tout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100 flex-1">
              {recentStudents.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-sm"
                      style={{ background: `hsl(${s.id.charCodeAt(1) * 40}, 65%, 50%)` }}
                    >
                      {s.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{s.name}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">{s.lastSeen} · {s.quizCount} quiz passés</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Score</p>
                      <ScoreBadge value={s.score} />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </main>
    </div>
  )
}
