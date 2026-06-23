"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Download,
  Search,
  CheckCircle2,
  XCircle,
  Check,
  Circle,
  Award,
  AlertCircle,
  RotateCcw
} from "lucide-react"
import { MOCK_QUIZZES } from "@/lib/quiz-utils"
import { clearSession } from "@/lib/session-storage"

/* ─── Mock session data ──────────────────────────────────────────────── */
const MOCK_SESSIONS = [
  { id: "sess1", userId: "s1", name: "Sophie Martin",  email: "sophie.m@ecole.fr",  date: "14 Oct 2024 · 10:23", score: 18, total: 20, duration: "24 min" },
  { id: "sess2", userId: "s2", name: "Lucas Bernard",  email: "lucas.b@ecole.fr",   date: "14 Oct 2024 · 10:45", score: 14, total: 20, duration: "29 min" },
  { id: "sess3", userId: "s3", name: "Emma Dubois",    email: "emma.d@ecole.fr",    date: "14 Oct 2024 · 11:02", score: 9,  total: 20, duration: "30 min" },
  { id: "sess4", userId: "s4", name: "Thomas Petit",   email: "thomas.p@ecole.fr",  date: "14 Oct 2024 · 11:30", score: 16, total: 20, duration: "27 min" },
  { id: "sess5", userId: "s5", name: "Léa Roux",       email: "lea.r@ecole.fr",     date: "15 Oct 2024 · 09:15", score: 20, total: 20, duration: "19 min" },
  { id: "sess6", userId: "s6", name: "Hugo Lemaire",   email: "hugo.l@ecole.fr",    date: "15 Oct 2024 · 10:00", score: 11, total: 20, duration: "22 min" },
  { id: "sess7", userId: "s7", name: "Chloé Moreau",   email: "chloe.m@ecole.fr",   date: "15 Oct 2024 · 10:15", score: 7,  total: 20, duration: "35 min" },
  { id: "sess8", userId: "s8", name: "Jules Blanc",    email: "jules.b@ecole.fr",   date: "15 Oct 2024 · 10:45", score: 13, total: 20, duration: "26 min" },
]

type FilterStatus = "Toutes" | "Validés" | "À revoir"

// ── Timeline horizontale (façon suivi commande) ──
function SessionProgressTimeline({ date, passed }: { date: string, passed: boolean }) {
  return (
    <div className="flex items-center w-full max-w-sm mx-auto xl:mx-0 mt-4 xl:mt-0 xl:flex-1 px-4">
      {/* Step 1: Assigné */}
      <div className="flex flex-col items-center sm:items-start relative flex-1">
        <div className="flex items-center w-full">
          <div className="w-5 h-5 rounded-full bg-[#16A34A] flex items-center justify-center z-10 shrink-0">
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
          <div className="h-0.5 bg-[#16A34A] flex-1 w-full mx-1" />
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5">Assigné</span>
      </div>

      {/* Step 2: Démarré */}
      <div className="flex flex-col items-center sm:items-start relative flex-1">
        <div className="flex items-center w-full">
          <div className="w-5 h-5 rounded-full bg-[#16A34A] flex items-center justify-center z-10 shrink-0">
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
          <div className="h-0.5 bg-[#16A34A] flex-1 w-full mx-1" />
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5">Démarré</span>
      </div>

      {/* Step 3: Soumis */}
      <div className="flex flex-col items-center sm:items-start relative">
        <div className="flex items-center">
          <div className={`w-5 h-5 rounded-full bg-white border-2 flex items-center justify-center z-10 shrink-0 ${passed ? 'border-[#16A34A]' : 'border-orange-500'}`}>
            <div className={`w-2 h-2 rounded-full ${passed ? 'bg-[#16A34A]' : 'bg-orange-500'}`} />
          </div>
        </div>
        <span className="text-[10px] font-bold text-slate-800 mt-1.5 whitespace-nowrap">Soumis</span>
        <span className="text-[9px] whitespace-nowrap text-slate-400">
          {date.split('·')[0]}
        </span>
      </div>
    </div>
  )
}

function SessionCard({ session, quizId }: { session: typeof MOCK_SESSIONS[0], quizId: string }) {
  const [resetDone, setResetDone] = useState(false)
  const initials = session.name.split(" ").map((n) => n[0]).join("")
  const colorHue = session.id.charCodeAt(4) * 50
  const note = (session.score / session.total) * 20
  const passed = note >= 10
  
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-4 sm:p-5 mb-4 hover:shadow-sm transition-shadow">
      <div className="flex flex-col xl:flex-row xl:items-center gap-6">
        
        {/* Partie Gauche : Info Étudiant */}
        <div className="flex items-center gap-4 xl:w-[280px] shrink-0">
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-inner shrink-0"
            style={{ background: `hsl(${colorHue}, 60%, 50%)` }}
          >
            {initials}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-[14px] leading-tight mb-0.5">{session.name}</h3>
            <div className="text-xs text-slate-500">{session.email}</div>
          </div>
        </div>

        {/* Partie Milieu : Timeline */}
        <SessionProgressTimeline date={session.date} passed={passed} />

        {/* Partie Droite : Score & Actions */}
        <div className="flex items-center justify-between xl:justify-end gap-6 shrink-0 xl:w-[320px] pt-4 xl:pt-0 border-t xl:border-t-0 border-slate-100 mt-2 xl:mt-0">
          
          <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 hidden sm:flex">
            {passed ? (
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
            ) : (
              <AlertCircle className="h-4 w-4 text-orange-500" />
            )}
            <div className="flex flex-col text-left">
              <span className={`text-[10px] font-bold ${passed ? 'text-[#16A34A]' : 'text-orange-600'}`}>
                {passed ? "Acquis" : "À revoir"}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-xl font-black text-slate-800 leading-none">{note.toFixed(0)}<span className="text-sm text-slate-400 font-bold">/20</span></span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                clearSession(quizId, session.userId)
                setResetDone(true)
                alert(`L'étudiant ${session.name} a été autorisé à recommencer le quiz.`)
              }}
              disabled={resetDone}
              className={`p-2 rounded-xl text-sm font-bold border transition-colors flex items-center justify-center ${
                resetDone 
                  ? "bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed" 
                  : "border-orange-200 text-orange-600 hover:bg-orange-50 hover:border-orange-300"
              }`}
              title="Autoriser à recommencer"
            >
              <RotateCcw size={16} />
            </button>
            <button className="px-5 py-2 rounded-xl text-sm font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors">
              Détail
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function QuizResultsPage() {
  const params = useParams()
  const quiz = MOCK_QUIZZES.find((q) => q.id === (params.id as string))
  const [activeTab, setActiveTab] = useState<FilterStatus>("Toutes")
  const [search, setSearch] = useState("")

  const filtered = MOCK_SESSIONS.filter((r) => {
    const note = (r.score / r.total) * 20
    const matchSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      activeTab === "Toutes" ||
      (activeTab === "Validés" && note >= 10) ||
      (activeTab === "À revoir" && note < 10)
    return matchSearch && matchFilter
  })

  const TABS: FilterStatus[] = ["Toutes", "Validés", "À revoir"]

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── TopBar simplifiée ───────────────────────────────────────────────── */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/teacher/quizzes"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-500 transition-colors shadow-sm"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
                Détails du quiz
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                {quiz?.title ?? "Évaluation de Mathématiques"} · {MOCK_SESSIONS.length} participations
              </p>
            </div>
          </div>
          
          <button className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <Download className="h-4 w-4" />
            Exporter CSV
          </button>
        </div>

        {/* Barre d'onglets façon e-commerce */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 gap-4">
          <div className="flex items-center gap-6">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-bold transition-all relative ${
                  activeTab === tab ? "text-[#16A34A]" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#16A34A] rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          <div className="relative pb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 mt-[-4px] h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher un étudiant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white outline-none focus:border-[#16A34A] transition-all font-medium shadow-sm"
            />
          </div>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 pb-20">
        
        {/* ── Liste des participations (façon Commandes) ──────────────── */}
        <div className="mb-10">
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2 mb-4">
            Participations
            <span className="bg-[#DCFCE7] text-[#16A34A] text-xs px-2 py-0.5 rounded-full font-bold">
              {filtered.length}
            </span>
          </h2>

          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-12 text-center shadow-sm">
              <Search className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-600">Aucun résultat trouvé</p>
            </div>
          ) : (
            <div className="flex flex-col gap-0">
              {filtered.map((session) => (
                <SessionCard key={session.id} session={session} quizId={quiz?.id || ""} />
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
