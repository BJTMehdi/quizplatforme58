"use client"

import { QuizSession } from "@/lib/types"
import { CheckCircle2, XCircle, Home, Trophy, Star, Clock } from "lucide-react"

interface FinalScorePageProps {
  session: QuizSession
  totalQuestions: number
  totalPoints: number
  onBackToHome: () => void
}

export function FinalScorePage({
  session,
  totalQuestions,
  totalPoints,
  onBackToHome,
}: FinalScorePageProps) {
  // Calcul de la note sur 20
  const maxScore   = totalPoints > 0 ? totalPoints : totalQuestions
  const note       = maxScore > 0 ? (session.score / maxScore) * 20 : 0
  const isPassing  = note >= 10
  const percentage = maxScore > 0 ? (session.score / maxScore) * 100 : 0
  const correct    = session.score
  const incorrect  = Math.max(0, totalQuestions - Math.round(session.score))

  // Mention qualitative
  const getMention = () => {
    if (note >= 18) return { label: "Excellent !", color: "#059669" }
    if (note >= 15) return { label: "Très bien", color: "#10B981" }
    if (note >= 12) return { label: "Bien", color: "#22C55E" }
    if (note >= 10) return { label: "Assez bien", color: "#84CC16" }
    if (note >= 8)  return { label: "Insuffisant", color: "#F59E0B" }
    return { label: "À retravailler", color: "#EF4444" }
  }
  const mention = getMention()

  return (
    <div
      className="fixed inset-0 flex items-center justify-center overflow-y-auto py-8"
      style={{ background: "#F8FAFC" }}
    >
      {/* Carte principale */}
      <div
        className="w-full max-w-lg mx-4 rounded-3xl overflow-hidden bg-white"
        style={{ boxShadow: "0 24px 64px rgba(0,0,0,0.12)" }}
      >
        {/* En-tête — gradient selon résultat */}
        <div
          className="px-8 py-10 text-center relative overflow-hidden"
          style={{
            background: isPassing
              ? "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)"
              : "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)",
          }}
        >
          {/* Étoiles décoratives */}
          {isPassing && (
            <>
              <Star
                size={12} fill="rgba(255,255,255,0.3)" color="transparent"
                style={{ position: "absolute", top: 20, left: 30 }}
              />
              <Star
                size={8} fill="rgba(255,255,255,0.2)" color="transparent"
                style={{ position: "absolute", top: 40, right: 50 }}
              />
              <Star
                size={14} fill="rgba(255,255,255,0.2)" color="transparent"
                style={{ position: "absolute", bottom: 20, left: 60 }}
              />
            </>
          )}

          <div
            className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            {isPassing ? (
              <Trophy className="h-10 w-10 text-white" />
            ) : (
              <XCircle className="h-10 w-10 text-white" />
            )}
          </div>
          <h1
            className="text-3xl font-bold text-white mb-1"
            style={{ fontFamily: "'Poppins', system-ui" }}
          >
            {isPassing ? "Félicitations !" : "Quiz terminé"}
          </h1>
          <p className="text-sm text-white/75">
            {isPassing
              ? "Vous avez réussi cette évaluation."
              : "Continuez à pratiquer pour vous améliorer."}
          </p>
        </div>

        {/* Corps */}
        <div className="px-8 py-8">
          {/* Score sur 20 */}
          <div className="text-center mb-6">
            <p className="text-sm text-slate-500 mb-2">Votre note finale</p>
            <div
              className="text-7xl font-bold tracking-tight"
              style={{
                fontFamily: "'Poppins', system-ui",
                color: isPassing ? "#2563EB" : "#EF4444",
              }}
            >
              {note.toFixed(1)}
            </div>
            <div className="text-xl text-slate-400 font-medium">/20</div>
            {/* Mention */}
            <div
              className="mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: mention.color + "18", color: mention.color }}
            >
              {mention.label}
            </div>
          </div>

          {/* Barre de progression */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-slate-500 mb-2">
              <span>Performance</span>
              <span className="font-semibold text-slate-700">{percentage.toFixed(0)} %</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${percentage}%`,
                  background: isPassing
                    ? "linear-gradient(90deg, #2563EB, #7C3AED)"
                    : "linear-gradient(90deg, #EF4444, #B91C1C)",
                }}
              />
            </div>
          </div>

          {/* Grille de statistiques */}
          <div
            className="grid grid-cols-3 gap-3 p-4 rounded-2xl mb-8"
            style={{ background: "#F8FAFC" }}
          >
            <div className="text-center p-3 bg-white rounded-xl border" style={{ borderColor: "#E2E8F0" }}>
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle2 className="h-4 w-4" style={{ color: "#22C55E" }} />
                <span
                  className="text-2xl font-bold"
                  style={{ color: "#22C55E", fontFamily: "'Poppins', system-ui" }}
                >
                  {correct}
                </span>
              </div>
              <p className="text-xs text-slate-400">Correctes</p>
            </div>

            <div className="text-center p-3 bg-white rounded-xl border" style={{ borderColor: "#E2E8F0" }}>
              <div className="flex items-center justify-center gap-1 mb-1">
                <XCircle className="h-4 w-4" style={{ color: "#EF4444" }} />
                <span
                  className="text-2xl font-bold"
                  style={{ color: "#EF4444", fontFamily: "'Poppins', system-ui" }}
                >
                  {incorrect}
                </span>
              </div>
              <p className="text-xs text-slate-400">Incorrectes</p>
            </div>

            <div className="text-center p-3 bg-white rounded-xl border" style={{ borderColor: "#E2E8F0" }}>
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock className="h-4 w-4" style={{ color: "#8B5CF6" }} />
                <span
                  className="text-2xl font-bold"
                  style={{ color: "#8B5CF6", fontFamily: "'Poppins', system-ui" }}
                >
                  {totalQuestions}
                </span>
              </div>
              <p className="text-xs text-slate-400">Questions</p>
            </div>
          </div>

          {/* Bouton retour */}
          <button
            onClick={onBackToHome}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white transition-all"
            style={{
              background: "linear-gradient(135deg, #2563EB, #7C3AED)",
              boxShadow: "0 4px 14px rgba(37,99,235,0.3)",
              fontFamily: "'Poppins', system-ui",
            }}
          >
            <Home className="h-4 w-4" />
            Retour au tableau de bord
          </button>
        </div>
      </div>
    </div>
  )
}
