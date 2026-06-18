"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Download,
  Search,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  BarChart3,
} from "lucide-react"
import { MOCK_QUIZZES } from "@/lib/quiz-utils"
import { StatCard } from "@/components/design-system"

/* ─── Mock session data ──────────────────────────────────────────────── */
const MOCK_SESSIONS = [
  { id: "sess1", name: "Sophie Martin",  email: "sophie.m@ecole.fr",  date: "14 Oct 2024 · 10:23", score: 18, total: 20, duration: "24 min" },
  { id: "sess2", name: "Lucas Bernard",  email: "lucas.b@ecole.fr",   date: "14 Oct 2024 · 10:45", score: 14, total: 20, duration: "29 min" },
  { id: "sess3", name: "Emma Dubois",    email: "emma.d@ecole.fr",    date: "14 Oct 2024 · 11:02", score: 9,  total: 20, duration: "30 min" },
  { id: "sess4", name: "Thomas Petit",   email: "thomas.p@ecole.fr",  date: "14 Oct 2024 · 11:30", score: 16, total: 20, duration: "27 min" },
  { id: "sess5", name: "Léa Roux",       email: "lea.r@ecole.fr",     date: "15 Oct 2024 · 09:15", score: 20, total: 20, duration: "19 min" },
]

type FilterStatus = "all" | "passed" | "failed"

export default function QuizResultsPage() {
  const params = useParams()
  const quiz = MOCK_QUIZZES.find((q) => q.id === (params.id as string))
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<FilterStatus>("all")

  const totalQuestions = quiz?.questions.length ?? 20
  const avgScore = MOCK_SESSIONS.reduce((s, r) => s + r.score, 0) / MOCK_SESSIONS.length
  const avgNote  = (avgScore / totalQuestions) * 20
  const passCount = MOCK_SESSIONS.filter((r) => (r.score / totalQuestions) * 20 >= 10).length
  const passRate  = Math.round((passCount / MOCK_SESSIONS.length) * 100)

  const filtered = MOCK_SESSIONS.filter((r) => {
    const note = (r.score / totalQuestions) * 20
    const matchSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === "all" ||
      (filter === "passed" && note >= 10) ||
      (filter === "failed" && note < 10)
    return matchSearch && matchFilter
  })

  const FILTER_TABS: { value: FilterStatus; label: string }[] = [
    { value: "all",    label: "Tous" },
    { value: "passed", label: "Réussi" },
    { value: "failed", label: "À revoir" },
  ]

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
            Résultats du Quiz
          </h1>
          <p className="text-xs text-slate-500">
            {quiz?.title ?? "Quiz"} · {MOCK_SESSIONS.length} participants
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
          <Download className="h-4 w-4" />
          Exporter CSV
        </button>
      </header>

      <main className="pt58-content">

        {/* ── Stat cards ───────────────────────────────────────── */}
        <div className="grid gap-5 mb-6" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <StatCard
            icon={<Users className="h-5 w-5" />}
            iconBg="#EEF2FF" iconColor="#4F46E5"
            value={MOCK_SESSIONS.length}
            label="Participants"
            trend={`${MOCK_SESSIONS.length} affectés`}
            trendUp
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            iconBg="#F5F3FF" iconColor="#8B5CF6"
            value={avgNote.toFixed(1)} suffix="/20"
            label="Moyenne générale"
            trend={avgNote >= 10 ? "Satisfaisant" : "En dessous du seuil"}
            trendUp={avgNote >= 10}
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            iconBg="#F0FDF4" iconColor="#22C55E"
            value={`${passRate}%`}
            label="Taux de réussite (≥ 10/20)"
            trend={`${passCount} / ${MOCK_SESSIONS.length} étudiants`}
            trendUp={passRate >= 50}
          />
        </div>

        {/* ── Score distribution bar ───────────────────────────── */}
        <div
          className="bg-white rounded-2xl border p-5 mb-6"
          style={{ borderColor: "#E2E8F0" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-slate-700" style={{ fontFamily: "'Poppins', system-ui" }}>
              Distribution des notes
            </h2>
          </div>
          <div className="flex items-end gap-1.5 h-16">
            {MOCK_SESSIONS.map((s) => {
              const note = (s.score / totalQuestions) * 20
              const pct  = (note / 20) * 100
              const color = note >= 16 ? "#22C55E" : note >= 10 ? "#4F46E5" : "#EF4444"
              return (
                <div key={s.id} className="flex-1 flex flex-col items-center gap-1 group">
                  <div
                    className="w-full rounded-t-md transition-all duration-300"
                    style={{ height: `${pct}%`, background: color, opacity: 0.85 }}
                    title={`${s.name} : ${note.toFixed(0)}/20`}
                  />
                  <span className="text-[10px] text-slate-400 truncate max-w-full text-center">
                    {s.name.split(" ")[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Table section ─────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#E2E8F0" }}>
          {/* Toolbar */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b"
            style={{ borderColor: "#F1F5F9" }}
          >
            {/* Filter tabs */}
            <div className="flex items-center gap-1">
              {FILTER_TABS.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setFilter(t.value)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                  style={
                    filter === t.value
                      ? { background: "#EEF2FF", color: "#4F46E5" }
                      : { color: "#64748B" }
                  }
                >
                  {t.label}
                  <span
                    className="ml-1.5 text-[11px] px-1.5 py-0.5 rounded-full"
                    style={
                      filter === t.value
                        ? { background: "#C7D2FE", color: "#4338CA" }
                        : { background: "#F1F5F9", color: "#94A3B8" }
                    }
                  >
                    {t.value === "all"
                      ? MOCK_SESSIONS.length
                      : t.value === "passed"
                      ? passCount
                      : MOCK_SESSIONS.length - passCount}
                  </span>
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un étudiant…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all w-52"
              />
            </div>
          </div>

          {/* Table */}
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Étudiant</th>
                <th>Date & Heure</th>
                <th>Durée</th>
                <th>Statut</th>
                <th>Note</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => {
                const note   = (r.score / totalQuestions) * 20
                const passed = note >= 10
                const pct    = (note / 20) * 100
                const initials = r.name.split(" ").map((n) => n[0]).join("")
                return (
                  <tr key={r.id}>
                    <td className="text-slate-400 font-mono text-xs">
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: `hsl(${r.id.charCodeAt(4) * 50}, 55%, 45%)` }}
                        >
                          {initials}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 text-sm">{r.name}</div>
                          <div className="text-xs text-slate-400">{r.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-slate-500 text-sm whitespace-nowrap">{r.date}</td>
                    <td className="text-slate-500 text-sm">{r.duration}</td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        {passed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#22C55E" }} />
                            <span className="badge badge-active text-[11px]">Réussi</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" style={{ color: "#EF4444" }} />
                            <span className="badge badge-expired text-[11px]">À revoir</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className="text-lg font-bold"
                        style={{
                          color: note >= 16 ? "#16A34A" : note >= 10 ? "#4F46E5" : "#DC2626",
                          fontFamily: "'Poppins', system-ui",
                        }}
                      >
                        {note.toFixed(0)}
                      </span>
                      <span className="text-slate-400 text-sm">/20</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 min-w-[100px]">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background: note >= 16 ? "#22C55E" : note >= 10 ? "#4F46E5" : "#EF4444",
                            }}
                          />
                        </div>
                        <span className="text-xs text-slate-400 w-8 text-right">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                    Aucun résultat trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Footer */}
          {filtered.length > 0 && (
            <div
              className="px-6 py-3 border-t text-xs text-slate-400 flex justify-between"
              style={{ borderColor: "#F1F5F9" }}
            >
              <span>{filtered.length} résultat{filtered.length > 1 ? "s" : ""}</span>
              <span>
                Moyenne filtrée :{" "}
                {(
                  (filtered.reduce((s, r) => s + (r.score / totalQuestions) * 20, 0) /
                    filtered.length) || 0
                ).toFixed(1)}/20
              </span>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
