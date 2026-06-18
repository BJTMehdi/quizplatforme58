"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, ArrowLeft, TrendingUp, CheckCircle2, XCircle, Trophy } from "lucide-react"

const MOCK_RESULTS = [
  { id: "r1", quizName: "Mathématiques — Chapitre 4",   subject: "Mathématiques", date: "14 oct. 2024", score: 14, total: 20 },
  { id: "r2", quizName: "Histoire — La Révolution",      subject: "Histoire",      date: "05 oct. 2024", score: 17, total: 20 },
  { id: "r3", quizName: "Physique — Mécanique",          subject: "Physique",      date: "28 sep. 2024", score: 9,  total: 20 },
  { id: "r4", quizName: "Anglais — Vocabulaire",         subject: "Anglais",       date: "15 sep. 2024", score: 19, total: 20 },
]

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
  value: string | number
  label: string
  sub?: string
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {sub && <div className="stat-card-trend up" style={{ marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

function ScoreBadge({ score, total }: { score: number; total: number }) {
  const passed = score >= total / 2
  return (
    <div className="flex items-center gap-2">
      {passed ? (
        <CheckCircle2 className="h-4 w-4 flex-shrink-0" style={{ color: "#22C55E" }} />
      ) : (
        <XCircle className="h-4 w-4 flex-shrink-0" style={{ color: "#EF4444" }} />
      )}
      <span className="font-bold text-base" style={{ color: passed ? "#22C55E" : "#EF4444" }}>
        {score}
      </span>
      <span className="text-slate-400 text-sm">/{total}</span>
    </div>
  )
}

export default function StudentResultsPage() {
  const [search, setSearch] = useState("")
  const filtered = MOCK_RESULTS.filter((r) =>
    r.quizName.toLowerCase().includes(search.toLowerCase())
  )
  const avgScore  = MOCK_RESULTS.reduce((sum, r) => sum + (r.score / r.total) * 20, 0) / MOCK_RESULTS.length
  const passCount = MOCK_RESULTS.filter((r) => r.score >= r.total / 2).length

  return (
    <>
      {/* ── Barre supérieure ──────────────────── */}
      <header className="pt58-topbar">
        <Link
          href="/student"
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors mr-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-slate-900" style={{ fontFamily: "'Poppins', system-ui" }}>
            Mes résultats
          </h1>
          <p className="text-xs text-slate-500">Historique complet de vos évaluations</p>
        </div>
        <Trophy className="h-5 w-5 text-slate-300" />
      </header>

      <main className="pt58-content">
        {/* ── Statistiques ───────────────────── */}
        <div className="grid gap-5 mb-8" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            iconBg="#EEF2FF" iconColor="#4F46E5"
            value={`${avgScore.toFixed(1)} / 20`}
            label="Score moyen"
            sub="Sur l'ensemble des quiz"
          />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            iconBg="#F0FDF4" iconColor="#22C55E"
            value={passCount}
            label="Quiz réussis"
            sub={`${MOCK_RESULTS.length - passCount} à améliorer`}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            iconBg="#F5F3FF" iconColor="#8B5CF6"
            value={MOCK_RESULTS.length}
            label="Total des évaluations"
            sub="Depuis l'inscription"
          />
        </div>

        {/* ── Tableau des résultats ───────────── */}
        <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "#E2E8F0" }}>
          {/* Barre d'outils */}
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "#F1F5F9" }}>
            <h2 className="text-base font-semibold text-slate-900" style={{ fontFamily: "'Poppins', system-ui" }}>
              Tous les résultats
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un quiz…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all w-52"
              />
            </div>
          </div>

          {/* Tableau */}
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Quiz</th>
                <th>Matière</th>
                <th>Date</th>
                <th>Résultat</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => {
                const passed = r.score >= r.total / 2
                return (
                  <tr key={r.id}>
                    <td className="text-slate-400 font-mono text-xs">{String(i + 1).padStart(2, "0")}</td>
                    <td>
                      <span className="font-medium text-slate-900">{r.quizName}</span>
                    </td>
                    <td>
                      <span className="text-sm text-slate-500">{r.subject}</span>
                    </td>
                    <td className="text-slate-500 text-sm whitespace-nowrap">{r.date}</td>
                    <td>
                      <span
                        className="badge"
                        style={
                          passed
                            ? { background: "#D1FAE5", color: "#065F46" }
                            : { background: "#FEE2E2", color: "#991B1B" }
                        }
                      >
                        {passed ? "Réussi" : "Insuffisant"}
                      </span>
                    </td>
                    <td>
                      <ScoreBadge score={r.score} total={r.total} />
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                    Aucun résultat trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  )
}
