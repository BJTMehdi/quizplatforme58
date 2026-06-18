"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { quizAnswerSchema, type QuizAnswerFormValues } from "@/lib/schemas"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import {
  canStudentAccessQuiz,
  calculateScore,
  CURRENT_STUDENT_ID,
  getResumeQuestionIndex,
  MOCK_ASSIGNMENTS,
  MOCK_QUIZZES,
} from "@/lib/quiz-utils"
import { generateId } from "@/lib/app-context"
import {
  loadSession,
  saveSession,
  saveResponse,
  loadResponses,
  clearSession,
} from "@/lib/session-storage"
import type { Quiz, QuizSession } from "@/lib/types"

/* ═══════════════════════════════════════════════════════════════
   CONSTANTES
════════════════════════════════════════════════════════════════ */
const CHOICE_LETTERS = ["A", "B", "C", "D"]

const CHOICE_COLORS: Record<number, { base: string; selected: string; border: string }> = {
  0: { base: "rgba(37,99,235,0.06)",  selected: "rgba(37,99,235,0.14)",  border: "#2563EB" },
  1: { base: "rgba(139,92,246,0.06)", selected: "rgba(139,92,246,0.14)", border: "#8B5CF6" },
  2: { base: "rgba(6,182,212,0.06)",  selected: "rgba(6,182,212,0.14)",  border: "#06B6D4" },
  3: { base: "rgba(16,185,129,0.06)", selected: "rgba(16,185,129,0.14)", border: "#10B981" },
}

/* ═══════════════════════════════════════════════════════════════
   STYLES INLINE (page isolée sans Tailwind layout)
════════════════════════════════════════════════════════════════ */
const examStyles = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.exam-root {
  position: fixed; inset: 0;
  display: flex; flex-direction: column;
  font-family: 'Inter', system-ui, sans-serif;
  background: #F0F4FF;
  overflow: hidden;
}

/* ── HEADER ────────────────────────────────────── */
.exam-header {
  flex-shrink: 0;
  background: linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  z-index: 50;
}
.exam-header-inner {
  max-width: 1280px; margin: 0 auto;
  display: flex; align-items: center; gap: 16px;
  padding: 14px 24px;
}
.exam-logo {
  display: flex; align-items: center; gap: 10px; flex-shrink: 0; text-decoration: none;
}
.exam-logo-icon {
  width: 36px; height: 36px; border-radius: 10px;
  background: linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 12px rgba(37,99,235,0.4); flex-shrink: 0;
}
.exam-logo-text {
  font-family: 'Poppins', system-ui; font-size: 0.95rem; font-weight: 700;
  color: #F1F5F9; letter-spacing: -0.01em;
}
.exam-logo-text span { color: #60A5FA; }

.exam-quiz-meta {
  flex: 1; min-width: 0;
  display: flex; flex-direction: column;
  align-items: center; text-align: center;
}
.exam-quiz-title {
  font-family: 'Poppins', system-ui; font-size: 0.95rem; font-weight: 700;
  color: #F1F5F9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  max-width: 420px;
}
.exam-quiz-sub { font-size: 0.72rem; color: #64748B; margin-top: 2px; }

.exam-timer-wrap { flex-shrink: 0; }
.exam-timer {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 18px; border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(8px);
  transition: all 0.3s;
}
.exam-timer.warning { border-color: rgba(245,158,11,0.4); background: rgba(245,158,11,0.1); }
.exam-timer.critical {
  border-color: rgba(239,68,68,0.5); background: rgba(239,68,68,0.12);
  animation: exam-pulse-red 1s ease-in-out infinite;
}
@keyframes exam-pulse-red {
  0%,100% { box-shadow: none; }
  50% { box-shadow: 0 0 0 3px rgba(239,68,68,0.2); }
}
.exam-timer-label { font-size: 0.67rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
.exam-timer.normal .exam-timer-label { color: #64748B; }
.exam-timer.warning .exam-timer-label { color: #D97706; }
.exam-timer.critical .exam-timer-label { color: #EF4444; }
.exam-timer-value {
  font-family: 'Poppins', system-ui; font-size: 1.4rem; font-weight: 800;
  font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1;
}
.exam-timer.normal .exam-timer-value { color: #F1F5F9; }
.exam-timer.warning .exam-timer-value { color: #FBBF24; }
.exam-timer.critical .exam-timer-value { color: #F87171; }

/* ── BARRE DE PROGRESSION ──────────────────────── */
.exam-progress-bar {
  height: 4px; background: rgba(255,255,255,0.08); position: relative; overflow: hidden;
}
.exam-progress-fill {
  height: 100%; transition: width 0.6s cubic-bezier(0.4,0,0.2,1);
  background: linear-gradient(90deg, #2563EB 0%, #8B5CF6 50%, #06B6D4 100%);
  position: relative;
}
.exam-progress-fill::after {
  content: ''; position: absolute; right: 0; top: 0; bottom: 0;
  width: 60px; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4));
  animation: exam-shimmer 2s ease-in-out infinite;
}
@keyframes exam-shimmer { 0%,100%{opacity:0} 50%{opacity:1} }

/* ── CORPS ─────────────────────────────────────── */
.exam-body {
  flex: 1; overflow-y: auto; display: flex;
  padding: 28px 24px;
  gap: 24px;
  justify-content: center;
}
.exam-main { width: 100%; max-width: 760px; display: flex; flex-direction: column; gap: 16px; }
.exam-sidebar-col { width: 220px; flex-shrink: 0; }

/* ── BADGE QUESTION ────────────────────────────── */
.exam-q-counter {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;
}
.exam-q-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 14px; border-radius: 99px; font-size: 0.78rem; font-weight: 700;
  background: linear-gradient(135deg, rgba(37,99,235,0.12), rgba(139,92,246,0.12));
  border: 1px solid rgba(99,102,241,0.25); color: #6366F1; letter-spacing: 0.02em;
}
.exam-q-dots { display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.exam-q-dot {
  width: 10px; height: 10px; border-radius: 3px;
  transition: all 0.3s;
}

/* ── CARTE QUESTION ────────────────────────────── */
.exam-card {
  border-radius: 22px; overflow: hidden;
  box-shadow: 0 8px 40px rgba(37,99,235,0.12), 0 2px 8px rgba(0,0,0,0.06);
  animation: exam-card-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both;
}
@keyframes exam-card-in {
  from { opacity: 0; transform: translateY(20px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.exam-card-header {
  padding: 28px 32px 24px;
  background: linear-gradient(135deg, #1E1B4B 0%, #2563EB 60%, #7C3AED 100%);
  position: relative; overflow: hidden;
}
.exam-card-header::before {
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(ellipse at 80% 0%, rgba(255,255,255,0.08) 0%, transparent 60%);
}
.exam-card-deco {
  position: absolute; border-radius: 50%; pointer-events: none; opacity: 0.12;
}
.exam-card-deco-1 { width: 200px; height: 200px; top: -80px; right: -60px; background: white; }
.exam-card-deco-2 { width: 120px; height: 120px; bottom: -40px; right: 40px; background: #60A5FA; }

.exam-tags { display: flex; align-items: center; gap: 8px; margin-bottom: 18px; position: relative; z-index: 1; }
.exam-tag {
  padding: 5px 12px; border-radius: 99px; font-size: 0.72rem; font-weight: 700;
  backdrop-filter: blur(6px);
}
.exam-tag-question { background: rgba(255,255,255,0.2); color: rgba(255,255,255,0.92); }
.exam-tag-points  { background: rgba(255,255,255,0.15); color: rgba(255,255,255,0.8); }
.exam-tag-penalty { background: rgba(239,68,68,0.35); color: #FCA5A5; }

.exam-question-text {
  font-family: 'Poppins', system-ui; font-size: 1.2rem; font-weight: 600;
  color: #fff; line-height: 1.55; position: relative; z-index: 1;
}

.exam-card-body { background: #fff; padding: 24px 32px 28px; }

/* ── GRILLE RÉPONSES ────────────────────────────── */
.exam-answers { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.exam-answer {
  display: flex; align-items: flex-start; gap: 14px;
  padding: 16px 18px; border-radius: 14px;
  border: 2px solid #E5E7EB; background: #FAFAFA;
  cursor: pointer; transition: all 0.22s cubic-bezier(0.4,0,0.2,1);
  text-align: left; outline: none; width: 100%;
}
.exam-answer:hover:not(:disabled):not(.selected) {
  border-color: #C7D2FE; background: #EEF2FF;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(99,102,241,0.15);
}
.exam-answer.selected {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
}
.exam-answer:disabled { cursor: not-allowed; opacity: 0.55; }

.exam-letter {
  width: 34px; height: 34px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 800; flex-shrink: 0;
  transition: all 0.22s;
}
.exam-answer-text { font-size: 0.88rem; color: #1E293B; line-height: 1.5; padding-top: 6px; flex: 1; }
.exam-check-icon { flex-shrink: 0; margin-top: 5px; }

/* ── PIED DE PAGE ─────────────────────────────── */
.exam-footer {
  flex-shrink: 0; padding: 16px 24px;
  background: rgba(255,255,255,0.9); backdrop-filter: blur(12px);
  border-top: 1px solid rgba(0,0,0,0.07);
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
}
.exam-footer-info { display: flex; align-items: center; gap: 20px; }
.exam-footer-stat { text-align: center; }
.exam-footer-stat-val { font-family: 'Poppins', system-ui; font-size: 1.1rem; font-weight: 800; color: #0F172A; }
.exam-footer-stat-lbl { font-size: 0.67rem; font-weight: 600; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }

.exam-validate-btn {
  display: flex; align-items: center; gap: 10px;
  padding: 14px 32px; border-radius: 14px; border: none;
  font-family: 'Poppins', system-ui; font-size: 0.95rem; font-weight: 700;
  color: #fff; cursor: pointer;
  background: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%);
  transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
  box-shadow: 0 4px 16px rgba(37,99,235,0.35);
  min-width: 220px; justify-content: center;
}
.exam-validate-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 28px rgba(37,99,235,0.45);
}
.exam-validate-btn:disabled {
  opacity: 0.45; cursor: not-allowed; transform: none;
  box-shadow: none;
}
.exam-validate-btn.last {
  background: linear-gradient(135deg, #059669 0%, #0D9488 100%);
  box-shadow: 0 4px 16px rgba(5,150,105,0.35);
}
.exam-validate-btn.last:hover:not(:disabled) {
  box-shadow: 0 8px 28px rgba(5,150,105,0.45);
}

/* ── MINI-MAP SIDEBAR ────────────────────────── */
.exam-minimap {
  background: #fff; border-radius: 18px; padding: 18px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.07);
  position: sticky; top: 0;
}
.exam-minimap-title {
  font-family: 'Poppins', system-ui; font-size: 0.7rem; font-weight: 700;
  color: #94A3B8; text-transform: uppercase; letter-spacing: 0.09em; margin-bottom: 14px;
}
.exam-minimap-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-bottom: 16px; }
.exam-minimap-cell {
  aspect-ratio: 1; border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.65rem; font-weight: 700; transition: all 0.2s;
}
.exam-minimap-legend { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.exam-minimap-legend-item { display: flex; align-items: center; gap: 7px; font-size: 0.7rem; color: #64748B; }
.exam-minimap-legend-dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
.exam-minimap-divider { height: 1px; background: #F1F5F9; margin: 10px 0; }
.exam-minimap-prog { }
.exam-minimap-prog-label { display: flex; justify-content: space-between; font-size: 0.7rem; color: #94A3B8; margin-bottom: 6px; }
.exam-minimap-prog-label span:last-child { font-weight: 700; color: #475569; }
.exam-minimap-bar { height: 5px; background: #F1F5F9; border-radius: 99px; overflow: hidden; }
.exam-minimap-fill { height: 100%; border-radius: 99px; transition: width 0.5s ease; background: linear-gradient(90deg, #2563EB, #7C3AED); }

/* ── ÉCRAN DE CHARGEMENT ─────────────────────── */
.exam-loading {
  position: fixed; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: linear-gradient(145deg, #0F172A 0%, #1E1B4B 100%);
  gap: 20px;
}
.exam-loading-icon {
  width: 72px; height: 72px; border-radius: 20px;
  background: linear-gradient(135deg, #2563EB, #8B5CF6);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 12px 40px rgba(37,99,235,0.5);
  animation: exam-icon-pulse 2s ease-in-out infinite;
}
@keyframes exam-icon-pulse {
  0%,100%{ transform: scale(1); box-shadow: 0 12px 40px rgba(37,99,235,0.5); }
  50%{ transform: scale(1.06); box-shadow: 0 16px 50px rgba(37,99,235,0.7); }
}
.exam-loading-text { font-family: 'Poppins', system-ui; font-size: 1rem; font-weight: 600; color: #94A3B8; }
.exam-loading-dots span { animation: exam-blink 1.4s ease-in-out infinite; }
.exam-loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.exam-loading-dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes exam-blink { 0%,80%,100%{opacity:0} 40%{opacity:1} }

/* ── BANNIÈRE TEMPS ÉCOULÉ ───────────────────── */
.exam-timeup-banner {
  margin-bottom: 16px; padding: 14px 20px;
  border-radius: 14px; border: 1px solid #FECACA; background: #FEF2F2;
  display: flex; align-items: center; gap: 12px;
}
.exam-timeup-text { font-size: 0.875rem; font-weight: 600; color: #991B1B; }

/* ── REPRISE SESSION ─────────────────────────── */
.exam-resume-banner {
  margin-bottom: 16px; padding: 14px 20px;
  border-radius: 14px; border: 1px solid #BAE6FD; background: #F0F9FF;
  display: flex; align-items: center; gap: 12px;
}
.exam-resume-text { font-size: 0.875rem; font-weight: 600; color: #0369A1; }

/* ── RESPONSIVE ─────────────────────────────── */
@media (max-width: 1024px) {
  .exam-sidebar-col { display: none; }
  .exam-main { max-width: 100%; }
}
@media (max-width: 640px) {
  .exam-header-inner { padding: 12px 16px; }
  .exam-logo-text { display: none; }
  .exam-quiz-title { font-size: 0.82rem; max-width: 160px; }
  .exam-timer { padding: 8px 12px; gap: 8px; }
  .exam-timer-value { font-size: 1.2rem; }
  .exam-timer-label { display: none; }
  .exam-body { padding: 16px; }
  .exam-card-header { padding: 20px 20px 18px; }
  .exam-card-body { padding: 18px 20px 22px; }
  .exam-answers { grid-template-columns: 1fr; }
  .exam-question-text { font-size: 1rem; }
  .exam-footer { padding: 12px 16px; flex-wrap: wrap; }
  .exam-footer-info { display: none; }
  .exam-validate-btn { width: 100%; min-width: auto; }
}
`

/* ═══════════════════════════════════════════════════════════════
   TIMER COMPONENT
════════════════════════════════════════════════════════════════ */
function ExamTimer({
  durationMinutes,
  onTimeUp,
}: {
  durationMinutes: number
  onTimeUp: () => void
}) {
  const total = durationMinutes * 60
  const [secs, setSecs] = useState(total)
  const [fired, setFired] = useState(false)

  const format = (s: number) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  useEffect(() => {
    if (secs <= 0) return
    const id = setInterval(() => {
      setSecs((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          if (!fired) { setFired(true); onTimeUp() }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [secs, fired, onTimeUp])

  const isWarning  = secs <= 120
  const isCritical = secs <= 30
  const cls = isCritical ? "critical" : isWarning ? "warning" : "normal"

  return (
    <div className={`exam-timer ${cls}`}>
      <div>
        <div className="exam-timer-label">Temps restant</div>
        <div className="exam-timer-value">{format(secs)}</div>
      </div>
      {/* Mini-bar */}
      <svg width="36" height="36" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
        <circle
          cx="18" cy="18" r="15" fill="none"
          stroke={isCritical ? "#F87171" : isWarning ? "#FBBF24" : "#60A5FA"}
          strokeWidth="3" strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 15}`}
          strokeDashoffset={`${2 * Math.PI * 15 * (1 - secs / total)}`}
          transform="rotate(-90 18 18)"
          style={{ transition: "stroke-dashoffset 1s linear" }}
        />
      </svg>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   SVG ICONS (inline pour éviter les imports)
════════════════════════════════════════════════════════════════ */
const IconCheck = ({ size = 18, color = "#fff" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill={color} />
    <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const IconChevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
)
const IconFlag = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" />
  </svg>
)
const IconAlert = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)
const IconResume = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round">
    <path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0115-6.7L21 8" />
    <path d="M3 22v-6h6" /><path d="M21 12a9 9 0 01-15 6.7L3 16" />
  </svg>
)
const IconBrain = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 01-4.96-.44 2.5 2.5 0 01-2.96-3.08 3 3 0 01-.34-5.58 2.5 2.5 0 013.32-3.97A2.5 2.5 0 019.5 2z" />
    <path d="M14.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 004.96-.44 2.5 2.5 0 002.96-3.08 3 3 0 00.34-5.58 2.5 2.5 0 00-3.32-3.97A2.5 2.5 0 0014.5 2z" />
  </svg>
)

/* ═══════════════════════════════════════════════════════════════
   ÉCRAN DE CHARGEMENT
════════════════════════════════════════════════════════════════ */
function ExamLoading() {
  return (
    <div className="exam-loading">
      <div className="exam-loading-icon"><IconBrain /></div>
      <p className="exam-loading-text">
        Chargement du quiz
        <span className="exam-loading-dots">
          <span>.</span><span>.</span><span>.</span>
        </span>
      </p>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   PAGE PRINCIPALE — MODE EXAMEN
════════════════════════════════════════════════════════════════ */
export default function ExamModePage() {
  const router = useRouter()
  const params = useParams()
  const quizId = params.id as string

  const quiz = MOCK_QUIZZES.find((q) => q.id === quizId) as Quiz | undefined
  const [session, setSession]       = useState<QuizSession | null>(null)
  const [qIndex, setQIndex]         = useState(0)
  const [timeUp, setTimeUp]         = useState(false)
  const [ready, setReady]           = useState(false)
  const [answered, setAnswered]     = useState<Set<number>>(new Set())
  const [resumed, setResumed]       = useState(false)
  const [animKey, setAnimKey]       = useState(0)   // force re-render for animation

  const form = useForm<QuizAnswerFormValues>({
    resolver: zodResolver(quizAnswerSchema),
    defaultValues: { selectedChoiceIndex: null },
  })

  /* ── Init / reprise (RG-07) ─────────────────── */
  useEffect(() => {
    if (!quiz) return
    if (!canStudentAccessQuiz(CURRENT_STUDENT_ID, quizId, MOCK_ASSIGNMENTS)) {
      router.push("/student")
      return
    }
    const existing = loadSession(quizId, CURRENT_STUDENT_ID)
    if (existing) {
      setSession(existing)
      const idx = getResumeQuestionIndex(existing, quiz)
      setQIndex(idx)
      const responses = loadResponses(existing.id)
      const answeredSet = new Set<number>()
      responses.forEach((r) => {
        const i = quiz.questions.findIndex((q) => q.id === r.questionId)
        if (i >= 0) answeredSet.add(i)
      })
      setAnswered(answeredSet)
      if (idx > 0) setResumed(true)
    } else {
      const s: QuizSession = {
        id: generateId(),
        userId: CURRENT_STUDENT_ID,
        quizId,
        startedAt: new Date(),
        currentQuestionId: quiz.questions[0]?.id ?? null,
        status: "en_cours",
        score: 0,
      }
      saveSession(s)
      setSession(s)
    }
    setReady(true)
  }, [quiz, quizId, router])

  const handleTimeUp = useCallback(() => {
    setTimeUp(true)
    // Auto-soumettre après 1.5s
    setTimeout(() => {
      if (!session) return
      const allResponses = loadResponses(session.id)
      const score = calculateScore(allResponses, quiz!, quiz!.gradingSystem)
      const finished: QuizSession = { ...session, status: "termine", score, currentQuestionId: null }
      saveSession(finished)
      clearSession(quizId, CURRENT_STUDENT_ID)
      router.push(`/student/quiz/${quizId}/result`)
    }, 1500)
  }, [session, quiz, quizId, router])

  if (!quiz || !ready || !session) return <ExamLoading />

  const question       = quiz.questions[qIndex]
  const total          = quiz.questions.length
  const progress       = ((qIndex + 1) / total) * 100
  const isLast         = qIndex === total - 1
  const selectedIndex  = form.watch("selectedChoiceIndex")

  /* ── Soumettre réponse (RG-08 : unidirectionnel) ── */
  const handleSubmit = (data: QuizAnswerFormValues) => {
    if (data.selectedChoiceIndex === null || timeUp) return
    const choice = question.choices[data.selectedChoiceIndex]

    // Auto-save immédiat
    saveResponse({
      id: generateId(),
      sessionId: session.id,
      questionId: question.id,
      answerId: choice.id,
      answeredAt: new Date(),
    })
    setAnswered((prev) => new Set([...prev, qIndex]))

    if (isLast) {
      const allResponses = loadResponses(session.id)
      const score = calculateScore(allResponses, quiz, quiz.gradingSystem)
      const finished: QuizSession = { ...session, status: "termine", score, currentQuestionId: null }
      saveSession(finished)
      clearSession(quizId, CURRENT_STUDENT_ID)
      router.push(`/student/quiz/${quizId}/result`)
    } else {
      const next = qIndex + 1
      const updated: QuizSession = { ...session, currentQuestionId: quiz.questions[next].id }
      saveSession(updated)
      setSession(updated)
      setQIndex(next)
      setAnimKey((k) => k + 1)
      form.reset({ selectedChoiceIndex: null })
      setResumed(false)
    }
  }

  return (
    <>
      <style>{examStyles}</style>

      <div className="exam-root">

        {/* ══ HEADER ════════════════════════════════════════ */}
        <header className="exam-header">
          <div className="exam-header-inner">

            {/* Logo */}
            <div className="exam-logo">
              <div className="exam-logo-icon"><IconBrain /></div>
              <div className="exam-logo-text">PT58 <span>Quiz</span></div>
            </div>

            {/* Titre */}
            <div className="exam-quiz-meta">
              <div className="exam-quiz-title" title={quiz.title}>{quiz.title}</div>
              <div className="exam-quiz-sub">
                {total} question{total > 1 ? "s" : ""} ·{" "}
                Notation {quiz.gradingSystem === "canadien" ? "Canadienne" : "Standard"}
              </div>
            </div>

            {/* Timer */}
            <div className="exam-timer-wrap">
              <ExamTimer durationMinutes={quiz.durationMinutes} onTimeUp={handleTimeUp} />
            </div>
          </div>

          {/* Barre de progression */}
          <div className="exam-progress-bar">
            <div className="exam-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </header>

        {/* ══ CORPS ══════════════════════════════════════════ */}
        <div className="exam-body">

          {/* ─ Colonne principale ─ */}
          <div className="exam-main">

            {/* Badge de question + dots */}
            <div className="exam-q-counter">
              <div className="exam-q-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" /><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
                </svg>
                Question {qIndex + 1} sur {total}
              </div>
              <div className="exam-q-dots">
                {quiz.questions.map((_, i) => (
                  <div
                    key={i}
                    className="exam-q-dot"
                    style={{
                      width: i === qIndex ? 20 : 10,
                      background:
                        i === qIndex   ? "#2563EB" :
                        answered.has(i)? "#22C55E" :
                        "#CBD5E1",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Bannière reprise session */}
            {resumed && (
              <div className="exam-resume-banner">
                <IconResume />
                <p className="exam-resume-text">
                  Reprise à la question {qIndex + 1} — votre progression a été restaurée (RG-07).
                </p>
              </div>
            )}

            {/* Bannière temps écoulé */}
            {timeUp && (
              <div className="exam-timeup-banner">
                <IconAlert />
                <p className="exam-timeup-text">
                  Temps écoulé — vos réponses sont en cours de soumission…
                </p>
              </div>
            )}

            {/* ─ Carte question ─ */}
            <div className="exam-card" key={animKey}>
              <div className="exam-card-header">
                <div className="exam-card-deco exam-card-deco-1" />
                <div className="exam-card-deco exam-card-deco-2" />

                {/* Tags */}
                <div className="exam-tags">
                  <span className="exam-tag exam-tag-question">
                    #{qIndex + 1}
                  </span>
                  {question.points !== undefined && (
                    <span className="exam-tag exam-tag-points">
                      {question.points} pt{question.points > 1 ? "s" : ""}
                    </span>
                  )}
                  {quiz.gradingSystem === "canadien" && (
                    <span className="exam-tag exam-tag-penalty">
                      −{question.penaltyPoints} si faux
                    </span>
                  )}
                </div>

                {/* Énoncé */}
                <div
                  className="exam-question-text"
                  dangerouslySetInnerHTML={{ __html: question.text }}
                />
              </div>

              {/* Corps — réponses */}
              <div className="exam-card-body">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)}>
                    <FormField
                      control={form.control}
                      name="selectedChoiceIndex"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className="exam-answers">
                              {question.choices.map((choice, i) => {
                                const isSelected = field.value === i
                                const colors = CHOICE_COLORS[i] ?? CHOICE_COLORS[0]
                                return (
                                  <button
                                    key={choice.id}
                                    type="button"
                                    disabled={timeUp}
                                    onClick={() => field.onChange(i)}
                                    className={`exam-answer${isSelected ? " selected" : ""}`}
                                    style={{
                                      borderColor: isSelected ? colors.border : "#E5E7EB",
                                      background: isSelected ? colors.selected : colors.base,
                                    }}
                                  >
                                    <div
                                      className="exam-letter"
                                      style={{
                                        background: isSelected ? colors.border : "#F1F5F9",
                                        color: isSelected ? "#fff" : "#94A3B8",
                                      }}
                                    >
                                      {CHOICE_LETTERS[i]}
                                    </div>
                                    <span className="exam-answer-text">{choice.text}</span>
                                    {isSelected && (
                                      <span className="exam-check-icon">
                                        <IconCheck size={20} color={colors.border} />
                                      </span>
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </div>
            </div>

          </div>

          {/* ─ Mini-map latérale (desktop) ─ */}
          <aside className="exam-sidebar-col">
            <div className="exam-minimap">
              <div className="exam-minimap-title">Navigation</div>

              <div className="exam-minimap-grid">
                {quiz.questions.map((_, i) => (
                  <div
                    key={i}
                    className="exam-minimap-cell"
                    style={{
                      background:
                        i === qIndex    ? "#2563EB" :
                        answered.has(i) ? "#D1FAE5" :
                        "#F1F5F9",
                      color:
                        i === qIndex    ? "#fff" :
                        answered.has(i) ? "#065F46" :
                        "#94A3B8",
                      boxShadow: i === qIndex ? "0 2px 8px rgba(37,99,235,0.4)" : "none",
                    }}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>

              <div className="exam-minimap-legend">
                <div className="exam-minimap-legend-item">
                  <div className="exam-minimap-legend-dot" style={{ background: "#2563EB" }} />
                  En cours
                </div>
                <div className="exam-minimap-legend-item">
                  <div className="exam-minimap-legend-dot" style={{ background: "#D1FAE5", border: "1px solid #6EE7B7" }} />
                  Validée
                </div>
                <div className="exam-minimap-legend-item">
                  <div className="exam-minimap-legend-dot" style={{ background: "#F1F5F9" }} />
                  Non répondue
                </div>
              </div>

              <div className="exam-minimap-divider" />

              <div className="exam-minimap-prog">
                <div className="exam-minimap-prog-label">
                  <span>Progression</span>
                  <span>{answered.size}/{total}</span>
                </div>
                <div className="exam-minimap-bar">
                  <div className="exam-minimap-fill" style={{ width: `${(answered.size / total) * 100}%` }} />
                </div>
              </div>
            </div>
          </aside>

        </div>

        {/* ══ PIED DE PAGE ════════════════════════════════ */}
        <footer className="exam-footer">
          {/* Infos stats */}
          <div className="exam-footer-info">
            <div className="exam-footer-stat">
              <div className="exam-footer-stat-val">{answered.size}</div>
              <div className="exam-footer-stat-lbl">Répondues</div>
            </div>
            <div style={{ width: 1, height: 28, background: "#E2E8F0" }} />
            <div className="exam-footer-stat">
              <div className="exam-footer-stat-val">{total - answered.size}</div>
              <div className="exam-footer-stat-lbl">Restantes</div>
            </div>
            <div style={{ width: 1, height: 28, background: "#E2E8F0" }} />
            <div className="exam-footer-stat">
              <div className="exam-footer-stat-val">{total}</div>
              <div className="exam-footer-stat-lbl">Total</div>
            </div>
          </div>

          {/* Bouton valider (RG-08 : PAS de bouton Précédent) */}
          <button
            className={`exam-validate-btn${isLast ? " last" : ""}`}
            disabled={selectedIndex === null || timeUp}
            onClick={form.handleSubmit(handleSubmit)}
            type="button"
          >
            {isLast ? (
              <>
                <IconFlag />
                Terminer l&apos;évaluation
              </>
            ) : (
              <>
                Valider et continuer
                <IconChevron />
              </>
            )}
          </button>
        </footer>

      </div>
    </>
  )
}
