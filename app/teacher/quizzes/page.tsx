"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Search,
  Bell,
  Plus,
  Clock,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  ArrowRight,
  Check,
  Circle,
  Users
} from "lucide-react"
import { MOCK_QUIZZES, MOCK_ASSIGNMENTS } from "@/lib/quiz-utils"
import type { QuizStatus, Quiz } from "@/lib/types"

type TabFilter = "Tous" | "Actif" | "Brouillon" | "Expiré" | "Terminé"

function countStudents(quizId: string) {
  return MOCK_ASSIGNMENTS.filter((a) => a.quizId === quizId).length
}

// ── Timeline horizontale (façon e-commerce) pour un quiz enseignant ──
function QuizProgressTimeline({ status, expiresAt }: { status: QuizStatus, expiresAt: string }) {
  const isDraft = status === "Brouillon"
  const isActive = status === "Actif"
  const isExpiringSoon = new Date(expiresAt).getTime() - new Date().getTime() < 3 * 24 * 60 * 60 * 1000

  return (
    <div className="flex items-center w-full max-w-md mx-auto xl:mx-0 mt-4 xl:mt-0 xl:flex-1 px-4">
      {/* Step 1: Créé / Brouillon */}
      <div className="flex flex-col items-center sm:items-start relative flex-1">
        <div className="flex items-center w-full">
          <div className={`w-5 h-5 rounded-full flex items-center justify-center z-10 shrink-0 ${!isDraft ? 'bg-[#16A34A]' : 'bg-amber-500'}`}>
            {!isDraft ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
          <div className={`h-0.5 flex-1 w-full mx-1 ${!isDraft ? 'bg-[#16A34A]' : 'bg-slate-200'}`} />
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5">Brouillon</span>
      </div>

      {/* Step 2: Publié / Actif */}
      <div className="flex flex-col items-center sm:items-start relative flex-1">
        <div className="flex items-center w-full">
          <div className={`w-5 h-5 rounded-full flex items-center justify-center z-10 shrink-0 ${isActive ? 'bg-[#16A34A]' : 'bg-slate-200'}`}>
             {isActive ? <Check className="h-3 w-3 text-white" strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
          <div className={`h-0.5 flex-1 w-full mx-1 ${isActive ? 'bg-slate-200' : 'bg-slate-200'}`} />
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5">Publié</span>
      </div>

      {/* Step 3: Limite */}
      <div className="flex flex-col items-center sm:items-start relative">
        <div className="flex items-center">
          <div className={`w-5 h-5 rounded-full bg-white border-2 flex items-center justify-center z-10 shrink-0 ${isActive && isExpiringSoon ? 'border-orange-500' : 'border-slate-300'}`}>
            <Circle className={`h-2.5 w-2.5 ${isActive && isExpiringSoon ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
          </div>
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5 whitespace-nowrap">Expiration</span>
        <span className={`text-[9px] whitespace-nowrap font-medium ${isActive && isExpiringSoon ? 'text-orange-600' : 'text-slate-400'}`}>
          {new Date(expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
        </span>
      </div>
    </div>
  )
}

// ── Carte pour les Quiz "En cours" ou "Brouillon" ──
function ActiveQuizCard({ quiz }: { quiz: Quiz }) {
  const initials = quiz.title.substring(0, 2).toUpperCase()
  const colorHue = quiz.title.charCodeAt(0) * 20
  const students = countStudents(quiz.id)

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-5 mb-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col xl:flex-row xl:items-center gap-6">
        
        {/* Partie Gauche : Info Quiz */}
        <div className="flex items-center gap-4 xl:w-[320px] shrink-0">
          <div 
            className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-inner shrink-0"
            style={{ background: `linear-gradient(135deg, hsl(${colorHue}, 70%, 60%), hsl(${colorHue + 30}, 80%, 50%))` }}
          >
            {initials}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-[15px] leading-tight mb-1">{quiz.title}</h3>
            <div className="text-xs text-slate-500 mb-1">ID: QZ-{quiz.id.toUpperCase().substring(0, 6)}</div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
              <span className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded"><Clock size={10} /> {quiz.durationMinutes} min</span>
              <span className="flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded"><BookOpen size={10} /> {quiz.questions.length} Qs</span>
            </div>
          </div>
        </div>

        {/* Partie Milieu : Timeline */}
        <QuizProgressTimeline status={quiz.status} expiresAt={quiz.expiresAt} />

        {/* Partie Droite : Actions */}
        <div className="flex items-center justify-between xl:justify-end gap-6 shrink-0 xl:w-[280px] pt-4 xl:pt-0 border-t xl:border-t-0 border-slate-100 mt-2 xl:mt-0">
          <div className="text-center xl:text-right">
            <span className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-0.5">Participants</span>
            <span className="block text-sm font-bold text-slate-800 flex items-center justify-center xl:justify-end gap-1.5">
              <Users size={14} className="text-blue-500" /> {students}
            </span>
          </div>
          <Link
            href={`/teacher/quiz/${quiz.id}/results`}
            className="px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 shadow-sm shadow-blue-500/20"
            style={{ background: "#2563EB" }}
          >
            {quiz.status === "Brouillon" ? "Modifier" : "Gérer"}
          </Link>
        </div>
      </div>
    </div>
  )
}

// ── Carte pour les Quiz "Terminés" ou "Expirés" (Historique) ──
function HistoryQuizCard({ quiz }: { quiz: Quiz }) {
  const initials = quiz.title.substring(0, 2).toUpperCase()
  const colorHue = quiz.title.charCodeAt(0) * 20
  const students = countStudents(quiz.id)
  const isExpired = quiz.status === "Expiré"

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-4 mb-3 hover:shadow-sm transition-shadow flex flex-col md:flex-row md:items-center gap-4">
      
      {/* Icon */}
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0 grayscale opacity-80"
        style={{ background: `hsl(${colorHue}, 60%, 50%)` }}
      >
        {initials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-slate-900 text-sm truncate">{quiz.title}</h3>
        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
          <span>Clôturé le {new Date(quiz.expiresAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long" })}</span>
          <span className="text-slate-300">•</span>
          <span>{quiz.durationMinutes} min</span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 w-36 shrink-0 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
        {!isExpired ? (
          <>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-blue-700">Terminé</span>
              <span className="text-[9px] text-slate-400">Évaluation close</span>
            </div>
          </>
        ) : (
          <>
            <AlertCircle className="h-4 w-4 text-rose-500" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-rose-600">Expiré</span>
              <span className="text-[9px] text-slate-400">Date dépassée</span>
            </div>
          </>
        )}
      </div>

      {/* Score & Action */}
      <div className="flex items-center justify-between md:justify-end gap-6 shrink-0 md:w-56 mt-2 md:mt-0">
        <div className="text-right flex items-center gap-2">
           <Users size={16} className="text-slate-400" />
           <span className="block text-lg font-black text-slate-800 leading-none">{students}</span>
        </div>
        <Link
          href={`/teacher/quiz/${quiz.id}/results`}
          className="px-4 py-1.5 rounded-lg border border-blue-600 text-[11px] font-bold text-blue-600 hover:bg-blue-50 transition-colors text-center"
        >
          Voir les résultats
        </Link>
      </div>

    </div>
  )
}

export default function QuizzesPage() {
  const [activeTab, setActiveTab] = useState<TabFilter>("Tous")
  const [search, setSearch] = useState("")

  const TABS: TabFilter[] = ["Tous", "Actif", "Brouillon", "Terminé", "Expiré"]

  const filteredQuizzes = MOCK_QUIZZES.filter((q) => {
    const matchTab = activeTab === "Tous" || q.status === activeTab
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase())
    return matchTab && matchSearch
  })

  const activeOrDraft = filteredQuizzes.filter(q => q.status === "Actif" || q.status === "Brouillon")
  const historyQuizzes = filteredQuizzes.filter(q => q.status === "Terminé" || q.status === "Expiré")

  const tabCount = (filter: TabFilter) =>
    filter === "Tous" ? MOCK_QUIZZES.length : MOCK_QUIZZES.filter((q) => q.status === filter).length

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* ── Top bar (structure identique au dashboard) ──────────────── */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between shadow-sm gap-4">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Gestion des Quiz</h1>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Créez, modifiez et suivez l'avancement de vos évaluations.</p>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <button className="relative p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors">
            <Bell className="h-4 w-4" />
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

      {/* ── Filtres et Recherche ───────────────────────────────────── */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-6 pb-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 gap-4">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {TABS.map(tab => {
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-bold transition-all relative flex items-center gap-2 ${
                    isActive ? "text-blue-600" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                    {tabCount(tab)}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative pb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 mt-[-4px] h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un quiz..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:w-64 pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500 transition-all font-medium shadow-sm"
            />
          </div>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 pb-20">

        {/* ── Section : EN COURS ET BROUILLONS ──────────────────────── */}
        {(activeTab === "Tous" || activeTab === "Actif" || activeTab === "Brouillon") && activeOrDraft.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2 mb-4">
              Quiz en cours
              <span className="bg-blue-50 text-blue-600 border border-blue-100 text-xs px-2 py-0.5 rounded-full font-bold">
                {activeOrDraft.length}
              </span>
            </h2>

            <div className="flex flex-col gap-0">
              {activeOrDraft.map((quiz) => (
                <ActiveQuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          </div>
        )}

        {/* ── Section : HISTORIQUE (TERMINÉS/EXPIRÉS) ───────────────── */}
        {(activeTab === "Tous" || activeTab === "Terminé" || activeTab === "Expiré") && historyQuizzes.length > 0 && (
          <div>
            <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2 mb-4">
              Historique
              <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">
                {historyQuizzes.length}
              </span>
            </h2>

            <div className="flex flex-col gap-0">
              {historyQuizzes.map((quiz) => (
                <HistoryQuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          </div>
        )}

        {/* ── Empty State ───────────────────────────────────────────── */}
        {filteredQuizzes.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 py-16 text-center shadow-sm mt-4">
            <Search className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700">Aucun quiz trouvé</h3>
            <p className="text-sm font-medium text-slate-500 mt-1">Modifiez vos filtres ou créez un nouveau quiz.</p>
          </div>
        )}

      </main>
    </div>
  )
}
