"use client"

import { useState } from "react"
import Link from "next/link"
import {
  PlusCircle,
  Search,
  Clock,
  Users,
  MoreHorizontal,
  ArrowUpRight,
  Copy,
  Trash2,
  LayoutGrid,
  List,
  Filter,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileEdit,
} from "lucide-react"
import { MOCK_QUIZZES, MOCK_ASSIGNMENTS } from "@/lib/quiz-utils"
import type { QuizStatus } from "@/lib/types"

type ViewMode = "table" | "grid"
type TabFilter = "all" | "Actif" | "Brouillon" | "Expiré" | "Terminé"

function StatusBadge({ status }: { status: QuizStatus }) {
  const cfg: Record<QuizStatus, { cls: string; icon: React.ReactNode }> = {
    Actif:     { cls: "badge badge-active",   icon: <CheckCircle2 className="h-3 w-3" /> },
    Expiré:    { cls: "badge badge-expired",  icon: <AlertCircle className="h-3 w-3" /> },
    Brouillon: { cls: "badge badge-draft",    icon: <FileEdit className="h-3 w-3" /> },
    Terminé:   { cls: "badge badge-done",     icon: <BookOpen className="h-3 w-3" /> },
  }
  const { cls, icon } = cfg[status] ?? { cls: "badge", icon: null }
  return (
    <span className={cls}>
      {icon}
      {status}
    </span>
  )
}

function countStudents(quizId: string) {
  return MOCK_ASSIGNMENTS.filter((a) => a.quizId === quizId).length
}

// ─── Dropdown menu (simple) ───────────────────────────────────────────────────
function ActionMenu({ quizId }: { quizId: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      >
        <MoreHorizontal className="h-4 w-4 text-slate-400" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-8 z-10 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1 animate-scale-in"
          style={{ border: "1px solid #E2E8F0" }}
        >
          <Link
            href={`/teacher/quiz/${quizId}/results`}
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowUpRight className="h-4 w-4 text-indigo-500" />
            Voir les résultats
          </Link>
          <button className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors w-full text-left">
            <Copy className="h-4 w-4 text-slate-400" />
            Dupliquer
          </button>
          <hr className="my-1 border-slate-100" />
          <button className="flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left">
            <Trash2 className="h-4 w-4" />
            Supprimer
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Grid card ────────────────────────────────────────────────────────────────
function QuizCard({ quiz }: { quiz: (typeof MOCK_QUIZZES)[0] }) {
  const students = countStudents(quiz.id)
  return (
    <div
      className="bg-white rounded-2xl border p-5 hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex items-start justify-between mb-3">
        <StatusBadge status={quiz.status} />
        <ActionMenu quizId={quiz.id} />
      </div>
      <h3
        className="text-sm font-semibold text-slate-900 mb-1 line-clamp-2 flex-1"
        style={{ fontFamily: "'Poppins', system-ui" }}
      >
        {quiz.title}
      </h3>
      <p className="text-xs text-slate-400 mb-4">
        Notation {quiz.gradingSystem === "canadien" ? "Canadienne" : "Standard"}
      </p>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 bg-slate-50 rounded-lg">
          <p className="text-base font-bold text-slate-800">{quiz.questions.length}</p>
          <p className="text-[10px] text-slate-400">Questions</p>
        </div>
        <div className="text-center p-2 bg-slate-50 rounded-lg">
          <p className="text-base font-bold text-slate-800">{quiz.durationMinutes}</p>
          <p className="text-[10px] text-slate-400">Minutes</p>
        </div>
        <div className="text-center p-2 bg-slate-50 rounded-lg">
          <p className="text-base font-bold text-slate-800">{students}</p>
          <p className="text-[10px] text-slate-400">Étudiants</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <span className="text-xs text-slate-400">
          Expire {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
        </span>
        <Link
          href={`/teacher/quiz/${quiz.id}/results`}
          className="text-xs font-semibold flex items-center gap-1"
          style={{ color: "#4F46E5" }}
        >
          Résultats <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function QuizzesPage() {
  const [tab, setTab] = useState<TabFilter>("all")
  const [view, setView] = useState<ViewMode>("table")
  const [search, setSearch] = useState("")

  const TABS: { value: TabFilter; label: string }[] = [
    { value: "all",      label: "Tous" },
    { value: "Actif",    label: "Actifs" },
    { value: "Brouillon",label: "Brouillons" },
    { value: "Expiré",   label: "Expirés" },
    { value: "Terminé",  label: "Terminés" },
  ]

  const filtered = MOCK_QUIZZES.filter((q) => {
    const matchTab = tab === "all" || q.status === tab
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const tabCount = (filter: TabFilter) =>
    filter === "all" ? MOCK_QUIZZES.length : MOCK_QUIZZES.filter((q) => q.status === filter).length

  return (
    <>
      {/* ── Top bar ──────────────────────────────────────────── */}
      <header className="pt58-topbar">
        <div className="flex-1">
          <h1
            className="text-lg font-bold text-slate-900"
            style={{ fontFamily: "'Poppins', system-ui" }}
          >
            Gestion des Quiz
          </h1>
          <p className="text-xs text-slate-500">
            {MOCK_QUIZZES.length} quiz au total · {MOCK_QUIZZES.filter((q) => q.status === "Actif").length} actifs
          </p>
        </div>
        <Link href="/teacher/quiz/new" className="btn-primary-gradient">
          <PlusCircle className="h-4 w-4" />
          Créer un quiz
        </Link>
      </header>

      <main className="pt58-content">
        {/* ── Toolbar ──────────────────────────────────────── */}
        <div
          className="flex items-center justify-between mb-6 bg-white rounded-2xl border px-5 py-4"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Tabs */}
          <div className="flex items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
                style={
                  tab === t.value
                    ? { background: "#EEF2FF", color: "#4F46E5" }
                    : { color: "#64748B" }
                }
              >
                {t.label}
                <span
                  className="text-[11px] px-1.5 py-0.5 rounded-full font-semibold"
                  style={
                    tab === t.value
                      ? { background: "#C7D2FE", color: "#4338CA" }
                      : { background: "#F1F5F9", color: "#94A3B8" }
                  }
                >
                  {tabCount(t.value)}
                </span>
              </button>
            ))}
          </div>

          {/* Search + view toggle */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all w-52"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <Filter className="h-4 w-4" />
              Filtres
            </button>
            <div className="flex border border-slate-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setView("table")}
                className="p-2 transition-colors"
                style={view === "table" ? { background: "#EEF2FF", color: "#4F46E5" } : { color: "#94A3B8" }}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("grid")}
                className="p-2 transition-colors"
                style={view === "grid" ? { background: "#EEF2FF", color: "#4F46E5" } : { color: "#94A3B8" }}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Content ──────────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border py-24 text-center" style={{ borderColor: "var(--border)" }}>
            <BookOpen className="h-12 w-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 text-sm">Aucun quiz trouvé pour ce filtre.</p>
          </div>
        ) : view === "table" ? (
          /* ── TABLE view ────────────────────────────────── */
          <div
            className="bg-white rounded-2xl border overflow-hidden"
            style={{ borderColor: "var(--border)" }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Titre</th>
                  <th>Statut</th>
                  <th>Questions</th>
                  <th>Durée</th>
                  <th>Étudiants</th>
                  <th>Notation</th>
                  <th>Expire le</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((quiz, i) => (
                  <tr key={quiz.id} className="animate-fade-in">
                    <td className="text-slate-400 font-mono text-xs">{String(i + 1).padStart(2, "0")}</td>
                    <td>
                      <div className="font-semibold text-slate-900 max-w-[220px] truncate">
                        {quiz.title}
                      </div>
                      {quiz.description && (
                        <div className="text-xs text-slate-400 mt-0.5 max-w-[220px] truncate">
                          {quiz.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={quiz.status} />
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <BookOpen className="h-3.5 w-3.5 text-slate-300" />
                        {quiz.questions.length}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-slate-300" />
                        {quiz.durationMinutes} min
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Users className="h-3.5 w-3.5 text-slate-300" />
                        {countStudents(quiz.id)}
                      </div>
                    </td>
                    <td className="text-slate-600 text-sm capitalize">
                      {quiz.gradingSystem}
                    </td>
                    <td className="text-slate-500 text-sm whitespace-nowrap">
                      {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "2-digit",
                      })}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/teacher/quiz/${quiz.id}/results`}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
                          style={{
                            background: "#EEF2FF",
                            color: "#4F46E5",
                          }}
                        >
                          <ArrowUpRight className="h-3 w-3" />
                          Résultats
                        </Link>
                        <ActionMenu quizId={quiz.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* ── GRID view ─────────────────────────────────── */
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            {filtered.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        )}

        {/* Footer info */}
        {filtered.length > 0 && (
          <p className="text-xs text-slate-400 mt-4 text-right">
            {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
          </p>
        )}
      </main>
    </>
  )
}
