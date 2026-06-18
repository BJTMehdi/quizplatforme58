"use client"

import Link from "next/link"
import {
  ArrowRight,
  GraduationCap,
  Users,
  BookOpen,
  CheckCircle,
  Zap,
  Trophy,
  BarChart3,
  Shield,
  Clock,
} from "lucide-react"

/* ─── Données ────────────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: BookOpen,
    title: "Création intuitive",
    desc: "Créez des quiz complets en quelques minutes avec génération automatique de questions vides.",
    color: "#2563EB",
    bg: "rgba(37,99,235,0.08)",
  },
  {
    icon: Users,
    title: "Affectation nominative",
    desc: "Affectez directement vos étudiants à chaque évaluation — sans code d'accès, sans friction.",
    color: "#06B6D4",
    bg: "rgba(6,182,212,0.08)",
  },
  {
    icon: Shield,
    title: "Reprise sécurisée",
    desc: "En cas de déconnexion, l'étudiant reprend exactement à la question où il s'était arrêté.",
    color: "#8B5CF6",
    bg: "rgba(139,92,246,0.08)",
  },
  {
    icon: BarChart3,
    title: "Résultats détaillés",
    desc: "Consultez les scores, le taux de réussite et l'analyse par question pour chaque évaluation.",
    color: "#22C55E",
    bg: "rgba(34,197,94,0.08)",
  },
  {
    icon: Clock,
    title: "Timer synchronisé",
    desc: "Minuterie en temps réel avec clôture et enregistrement automatiques à l'expiration.",
    color: "#F59E0B",
    bg: "rgba(245,158,11,0.08)",
  },
  {
    icon: Trophy,
    title: "Double notation",
    desc: "Notation Standard ou Canadienne (avec pénalités) selon vos exigences pédagogiques.",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.08)",
  },
]

const STATS = [
  { value: "1 000+", label: "Étudiants actifs" },
  { value: "500+",   label: "Quiz créés" },
  { value: "95%",    label: "Taux de réussite" },
  { value: "0",      label: "Code d'accès requis" },
]

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        fontFamily: "'Poppins', 'Inter', system-ui, sans-serif",
        background: "linear-gradient(160deg, #0F172A 0%, #1E1B4B 40%, #0F172A 80%, #0C1A2E 100%)",
      }}
    >
      {/* ── BRUIT / GRILLE ─────────────────────────────── */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* ── BLOBS LUMINEUX ─────────────────────────────── */}
      <div
        className="pointer-events-none fixed top-0 right-0 h-[600px] w-[600px] opacity-25"
        style={{
          background: "radial-gradient(circle, #2563EB 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="pointer-events-none fixed bottom-0 left-0 h-[500px] w-[500px] opacity-15"
        style={{
          background: "radial-gradient(circle, #06B6D4 0%, transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="pointer-events-none fixed top-1/2 left-1/3 h-[400px] w-[400px] opacity-10"
        style={{
          background: "radial-gradient(circle, #8B5CF6 0%, transparent 70%)",
          filter: "blur(100px)",
        }}
      />

      {/* ═══════════════════════════════════════════════
          NAVBAR
      ════════════════════════════════════════════════ */}
      <nav
        className="relative z-20 flex items-center justify-between px-8 py-5 max-w-7xl mx-auto"
        style={{ fontFamily: "'Poppins', system-ui" }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%)",
              boxShadow: "0 4px 14px rgba(37,99,235,0.4)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span
            className="text-white font-bold text-lg tracking-tight"
            style={{ letterSpacing: "-0.01em" }}
          >
            PT58 <span style={{ color: "#60A5FA" }}>Quiz</span>
          </span>
        </Link>

        {/* CTA navbar */}
        <Link
          href="/auth"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
          style={{
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.15)",
            backdropFilter: "blur(8px)",
          }}
        >
          Se connecter
          <ArrowRight size={14} />
        </Link>
      </nav>

      {/* ═══════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════ */}
      <section className="relative z-10 px-6 pt-16 pb-24 text-center max-w-5xl mx-auto">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-widest mb-8"
          style={{
            background: "rgba(37,99,235,0.18)",
            border: "1px solid rgba(99,102,241,0.35)",
            color: "#A5B4FC",
          }}
        >
          <Zap size={11} />
          Plateforme d&apos;évaluation scolaire moderne
        </div>

        {/* Headline */}
        <h1
          className="text-5xl md:text-7xl font-black text-white mb-6 leading-[1.05]"
          style={{ letterSpacing: "-0.03em" }}
        >
          L&apos;apprentissage{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #60A5FA 0%, #06B6D4 50%, #A78BFA 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            rendu simple.
          </span>
        </h1>

        {/* Sous-titre */}
        <p
          className="text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed"
          style={{ color: "#94A3B8" }}
        >
          Une plateforme moderne pour créer, gérer et réussir vos quiz.
          Conçue pour les enseignants et les étudiants — sans code d&apos;accès, sans friction.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/auth"
            id="cta-enseignant"
            className="group flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-bold text-base transition-all"
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)",
              boxShadow: "0 8px 32px rgba(37,99,235,0.4)",
              minWidth: "220px",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={20} />
            Espace Enseignant
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/auth"
            id="cta-etudiant"
            className="group flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base transition-all"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1.5px solid rgba(255,255,255,0.15)",
              color: "#E2E8F0",
              backdropFilter: "blur(12px)",
              minWidth: "220px",
              justifyContent: "center",
            }}
          >
            <Users size={20} />
            Espace Étudiant
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6">
          {[
            "Affectation nominative directe",
            "Navigation unidirectionnelle",
            "Reprise de session (RG-07)",
          ].map((label) => (
            <div
              key={label}
              className="flex items-center gap-2 text-sm"
              style={{ color: "#64748B" }}
            >
              <CheckCircle size={14} style={{ color: "#22C55E" }} />
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          STATS BAR
      ════════════════════════════════════════════════ */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 mb-24">
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(16px)",
          }}
        >
          {STATS.map((s) => (
            <div
              key={s.label}
              className="flex flex-col items-center justify-center py-8 px-4 text-center"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <div
                className="text-3xl md:text-4xl font-black mb-2 text-white"
                style={{ fontFamily: "'Poppins', system-ui" }}
              >
                {s.value}
              </div>
              <div className="text-xs font-medium" style={{ color: "#64748B" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          FEATURES GRID
      ════════════════════════════════════════════════ */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 mb-24">
        <div className="text-center mb-14">
          <h2
            className="text-3xl md:text-4xl font-black text-white mb-4"
            style={{ letterSpacing: "-0.02em" }}
          >
            Tout ce dont vous avez besoin
          </h2>
          <p className="text-base max-w-xl mx-auto" style={{ color: "#64748B" }}>
            Une suite complète d&apos;outils pédagogiques pensée pour les éducateurs et les apprenants.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="group rounded-2xl p-6 transition-all duration-300 cursor-default"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  backdropFilter: "blur(8px)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)"
                  ;(e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.14)"
                  ;(e.currentTarget as HTMLElement).style.transform = "translateY(-3px)"
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"
                  ;(e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"
                  ;(e.currentTarget as HTMLElement).style.transform = ""
                }}
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl mb-4"
                  style={{ background: f.bg, border: `1px solid ${f.color}25` }}
                >
                  <Icon size={20} color={f.color} />
                </div>
                <h3
                  className="text-base font-bold text-white mb-2"
                  style={{ fontFamily: "'Poppins', system-ui" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "#64748B" }}>
                  {f.desc}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════
          CTA FINAL
      ════════════════════════════════════════════════ */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-24 text-center">
        <div
          className="rounded-3xl p-12"
          style={{
            background: "linear-gradient(135deg, rgba(37,99,235,0.2) 0%, rgba(139,92,246,0.2) 100%)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(20px)",
          }}
        >
          <h2
            className="text-3xl md:text-4xl font-black text-white mb-4"
            style={{ letterSpacing: "-0.02em" }}
          >
            Prêt à commencer ?
          </h2>
          <p className="mb-8 text-base" style={{ color: "#94A3B8" }}>
            Rejoignez des centaines d&apos;établissements qui font confiance à PT58 Quiz.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-white font-bold transition-all"
              style={{
                background: "linear-gradient(135deg, #2563EB, #7C3AED)",
                boxShadow: "0 6px 24px rgba(37,99,235,0.4)",
              }}
            >
              <GraduationCap size={18} />
              Je suis enseignant
            </Link>
            <Link
              href="/auth"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "#E2E8F0",
              }}
            >
              <Users size={18} />
              Je suis étudiant
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────── */}
      <footer
        className="relative z-10 border-t py-8 text-center text-xs"
        style={{ borderColor: "rgba(255,255,255,0.06)", color: "#475569" }}
      >
        © 2026 PT58 Quiz Platform — Tous droits réservés
      </footer>
    </div>
  )
}
