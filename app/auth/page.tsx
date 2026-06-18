"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Mail, Lock, Eye, EyeOff, ArrowRight, BookOpen, Zap, Trophy, Users, CheckCircle } from "lucide-react"
import { loginSchema, type LoginFormValues } from "@/lib/schemas"
import { authenticateUser } from "@/lib/quiz-utils"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

/* ─────────────────────────────────────────────
   PAGE-SCOPED STYLES
───────────────────────────────────────────── */
const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&family=Inter:wght@400;500;600&display=swap');

  .login-page * { box-sizing: border-box; }
  .login-page {
    position: fixed; inset: 0;
    display: flex;
    font-family: 'Inter', system-ui, sans-serif;
    overflow: hidden;
  }

  /* ══ LEFT — Formulaire ══ */
  .lp-left {
    width: 50%;
    display: flex; flex-direction: column;
    justify-content: center; align-items: center;
    background: #ffffff;
    overflow-y: auto;
    position: relative; z-index: 2;
  }
  .lp-left-inner {
    width: 100%; max-width: 440px;
    padding: 48px 40px;
  }

  /* Logo */
  .lp-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 36px; }
  .lp-logo-icon {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 14px rgba(37,99,235,0.35); flex-shrink: 0;
  }
  .lp-logo-text {
    font-family: 'Poppins', system-ui; font-size: 1.1rem; font-weight: 700;
    color: #0F172A; letter-spacing: -0.01em; line-height: 1.2;
  }
  .lp-logo-text span { color: #2563EB; }

  /* Heading */
  .lp-heading {
    font-family: 'Poppins', system-ui; font-size: 2rem; font-weight: 800;
    color: #0F172A; letter-spacing: -0.03em; line-height: 1.15;
    margin: 0 0 8px 0;
  }
  .lp-subheading { font-size: 0.9rem; color: #64748B; line-height: 1.6; margin: 0 0 36px 0; }

  /* Champs */
  .lp-field-label { display: block; font-size: 0.8125rem; font-weight: 600; color: #374151; margin-bottom: 7px; }
  .lp-input-wrap { position: relative; }
  .lp-input-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: #9CA3AF; width: 17px; height: 17px; pointer-events: none; transition: color 0.2s;
  }
  .lp-input {
    width: 100%; padding: 13px 16px 13px 44px;
    border-radius: 12px; border: 1.5px solid #E5E7EB;
    background: #F9FAFB; font-size: 0.875rem; color: #111827;
    font-family: 'Inter', system-ui; outline: none;
    transition: all 0.22s cubic-bezier(0.4,0,0.2,1); -webkit-appearance: none;
  }
  .lp-input::placeholder { color: #9CA3AF; }
  .lp-input:focus { border-color: #2563EB; background: #fff; box-shadow: 0 0 0 4px rgba(37,99,235,0.1); }
  .lp-input-pr { padding-right: 48px; }
  .lp-eye-btn {
    position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer; color: #9CA3AF; padding: 2px;
    transition: color 0.2s; line-height: 0; display: flex; align-items: center;
  }
  .lp-eye-btn:hover { color: #2563EB; }

  .lp-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .lp-remember-label { font-size: 0.8125rem; color: #4B5563; cursor: pointer; user-select: none; }
  .lp-forgot { font-size: 0.8125rem; font-weight: 600; color: #2563EB; text-decoration: none; transition: color 0.15s; white-space: nowrap; }
  .lp-forgot:hover { color: #1D4ED8; text-decoration: underline; }

  /* Bouton principal */
  .lp-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 14px 20px; border-radius: 12px; font-size: 0.9375rem; font-weight: 700;
    color: #fff; background: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%);
    border: none; cursor: pointer; font-family: 'Poppins', system-ui;
    transition: all 0.25s cubic-bezier(0.4,0,0.2,1);
    box-shadow: 0 4px 20px rgba(37,99,235,0.38); position: relative; overflow: hidden;
  }
  .lp-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,99,235,0.45); }
  .lp-btn:active { transform: translateY(0); }
  .lp-btn:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

  /* Alerte erreur */
  .lp-error-box {
    display: flex; align-items: center; gap: 10px;
    padding: 12px 14px; border-radius: 12px;
    background: #FEF2F2; border: 1px solid #FECACA;
    font-size: 0.8125rem; color: #991B1B;
  }

  .lp-signup-row { text-align: center; font-size: 0.875rem; color: #6B7280; margin-top: 28px; }
  .lp-signup-link { color: #2563EB; font-weight: 700; text-decoration: none; transition: color 0.15s; }
  .lp-signup-link:hover { color: #1D4ED8; text-decoration: underline; }
  .lp-form-gap { display: flex; flex-direction: column; gap: 18px; }

  /* ══ RIGHT — Motivation ══ */
  .lp-right {
    width: 50%; position: relative; overflow-y: auto;
    display: flex; align-items: flex-start; justify-content: center;
    background: linear-gradient(145deg, #0F172A 0%, #1E1B4B 40%, #0C1445 70%, #0F172A 100%);
  }
  .lp-blob { position: absolute; border-radius: 50%; filter: blur(70px); pointer-events: none; }
  .lp-blob-1 { width: 420px; height: 420px; top: -100px; right: -80px;
    background: radial-gradient(circle, rgba(37,99,235,0.4) 0%, transparent 70%);
    animation: lp-blob1 8s ease-in-out infinite alternate; }
  .lp-blob-2 { width: 340px; height: 340px; bottom: -80px; left: -60px;
    background: radial-gradient(circle, rgba(6,182,212,0.3) 0%, transparent 70%);
    animation: lp-blob2 10s ease-in-out infinite alternate; }
  .lp-blob-3 { width: 260px; height: 260px; top: 40%; left: 30%;
    background: radial-gradient(circle, rgba(139,92,246,0.25) 0%, transparent 70%);
    animation: lp-blob3 12s ease-in-out infinite alternate; }
  @keyframes lp-blob1 { from { transform: translate(0,0) scale(1); } to { transform: translate(-30px,40px) scale(1.08); } }
  @keyframes lp-blob2 { from { transform: translate(0,0) scale(1); } to { transform: translate(40px,-30px) scale(1.12); } }
  @keyframes lp-blob3 { from { transform: translate(0,0) scale(1); } to { transform: translate(-20px,20px) scale(0.9); } }
  .lp-grid-overlay {
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 52px 52px; pointer-events: none;
  }
  .lp-right-inner {
    position: relative; z-index: 2; padding: 48px 52px;
    display: flex; flex-direction: column; align-items: flex-start;
    width: 100%; max-width: 560px;
  }
  .lp-badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px;
    border-radius: 99px; background: rgba(37,99,235,0.18);
    border: 1px solid rgba(99,102,241,0.35); font-size: 0.75rem; font-weight: 700;
    color: #A5B4FC; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 24px;
  }
  .lp-headline {
    font-family: 'Poppins', system-ui; font-size: 2.75rem; font-weight: 900;
    color: #fff; line-height: 1.1; letter-spacing: -0.03em; margin: 0 0 20px 0;
  }
  .lp-headline-accent {
    background: linear-gradient(135deg, #60A5FA 0%, #06B6D4 50%, #A78BFA 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .lp-motive { font-size: 1rem; color: #94A3B8; line-height: 1.75; max-width: 420px; margin: 0 0 36px 0; }

  .lp-illus-card {
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
    border-radius: 20px; padding: 20px 24px; backdrop-filter: blur(12px);
    display: flex; align-items: center; gap: 16px;
    transition: transform 0.3s ease, box-shadow 0.3s ease; margin-bottom: 28px;
  }
  .lp-illus-card:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.25); }
  .lp-illus-icon-wrap {
    width: 52px; height: 52px; border-radius: 14px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .lp-illus-title { font-family: 'Poppins', system-ui; font-size: 0.95rem; font-weight: 700; color: #F1F5F9; margin: 0 0 3px 0; }
  .lp-illus-sub { font-size: 0.78rem; color: #64748B; margin: 0; }

  .lp-float {
    position: absolute; border-radius: 14px; padding: 10px 14px;
    display: flex; align-items: center; gap: 8px;
    font-size: 0.75rem; font-weight: 600; backdrop-filter: blur(16px);
    border: 1px solid rgba(255,255,255,0.15); white-space: nowrap; pointer-events: none;
  }
  .lp-float-1 { top: -18px; right: 10px; background: rgba(37,99,235,0.25); color: #93C5FD; animation: lp-float-y 4s ease-in-out infinite; }
  .lp-float-2 { bottom: -18px; left: 10px; background: rgba(6,182,212,0.2); color: #67E8F9; animation: lp-float-y 5s ease-in-out infinite 0.8s; }
  @keyframes lp-float-y { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }

  .lp-features { display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; }
  .lp-feature { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; color: #94A3B8; }
  .lp-feature-dot { width: 20px; height: 20px; border-radius: 6px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }

  .lp-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; width: 100%; }
  .lp-stat {
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px; padding: 16px 14px; text-align: center;
    transition: all 0.3s cubic-bezier(0.4,0,0.2,1); cursor: default;
  }
  .lp-stat:hover { border-color: rgba(255,255,255,0.2); transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
  .lp-stat-icon { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px; }
  .lp-stat-value { font-family: 'Poppins', system-ui; font-size: 1.4rem; font-weight: 800; color: #F1F5F9; line-height: 1; margin-bottom: 4px; }
  .lp-stat-label { font-size: 0.72rem; font-weight: 500; color: #64748B; line-height: 1.3; }

  @media (max-width: 900px) {
    .lp-left { width: 100%; }
    .lp-right { display: none; }
    .lp-left-inner { padding: 36px 28px; max-width: 100%; }
    .lp-heading { font-size: 1.75rem; }
  }
  @media (max-width: 500px) { .lp-left-inner { padding: 28px 20px; } }

  @keyframes lp-slide-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes lp-slide-right { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
  .lp-anim-left  { animation: lp-slide-up   0.55s cubic-bezier(0.4,0,0.2,1) both; }
  .lp-anim-right { animation: lp-slide-right 0.6s  cubic-bezier(0.4,0,0.2,1) 0.1s both; }

  @keyframes lp-spin { to { transform: rotate(360deg); } }
  .lp-spin { animation: lp-spin 0.9s linear infinite; }
`

/* ─────────────────────────────────────────────
   STATS (panneau droit)
───────────────────────────────────────────── */
const STATS = [
  { value: "1K+", label: "Étudiants", icon: Users, iconBg: "rgba(37,99,235,0.25)", iconColor: "#60A5FA" },
  { value: "500+", label: "Quiz", icon: BookOpen, iconBg: "rgba(6,182,212,0.2)", iconColor: "#22D3EE" },
  { value: "95%", label: "Réussite", icon: Trophy, iconBg: "rgba(139,92,246,0.22)", iconColor: "#A78BFA" },
]

const FEATURES_RIGHT = [
  { text: "Affectation nominative directe (sans code)", color: "#2563EB", bg: "rgba(37,99,235,0.18)" },
  { text: "Retour instantané et analyses détaillées", color: "#06B6D4", bg: "rgba(6,182,212,0.18)" },
  { text: "Reprise de session sécurisée (RG-07)", color: "#8B5CF6", bg: "rgba(139,92,246,0.18)" },
]

/* ─────────────────────────────────────────────
   PANNEAU DROIT
───────────────────────────────────────────── */
function MotivationPanel() {
  return (
    <div className="lp-right">
      <div className="lp-blob lp-blob-1" />
      <div className="lp-blob lp-blob-2" />
      <div className="lp-blob lp-blob-3" />
      <div className="lp-grid-overlay" />

      <div className="lp-right-inner lp-anim-right">
        <div className="lp-badge">
          <Zap size={11} />
          Plateforme d&apos;évaluation académique
        </div>

        <h2 className="lp-headline">
          Apprendre, Progresser,{" "}
          <span className="lp-headline-accent">Réussir.</span>
        </h2>

        <p className="lp-motive">
          Chaque quiz est une nouvelle opportunité d&apos;améliorer vos compétences,
          d&apos;acquérir des connaissances et d&apos;atteindre vos objectifs.
        </p>

        {/* Carte illustration */}
        <div style={{ position: "relative", width: "100%", marginBottom: "36px" }}>
          <div className="lp-float lp-float-1">
            <Trophy size={12} fill="#93C5FD" />
            Meilleur score aujourd&apos;hui
          </div>

          <div className="lp-illus-card">
            <div
              className="lp-illus-icon-wrap"
              style={{ background: "linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%)" }}
            >
              <BookOpen size={24} color="#fff" />
            </div>
            <div>
              <p className="lp-illus-title">Session de quiz active</p>
              <p className="lp-illus-sub">12 questions · 24 min restantes · 340 étudiants en ligne</p>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "4px" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 6px #22C55E" }} />
              <span style={{ fontSize: "0.7rem", color: "#22C55E", fontWeight: 600 }}>EN DIRECT</span>
            </div>
          </div>

          <div className="lp-float lp-float-2">
            <CheckCircle size={12} />
            Quiz terminé — score 92 % !
          </div>
        </div>

        {/* Fonctionnalités */}
        <div className="lp-features">
          {FEATURES_RIGHT.map((f) => (
            <div key={f.text} className="lp-feature">
              <div className="lp-feature-dot" style={{ background: f.bg }}>
                <CheckCircle size={12} color={f.color} />
              </div>
              {f.text}
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="lp-stats">
          {STATS.map((s) => {
            const Icon = s.icon
            return (
              <div key={s.label} className="lp-stat">
                <div className="lp-stat-icon" style={{ background: s.iconBg }}>
                  <Icon size={15} color={s.iconColor} />
                </div>
                <div className="lp-stat-value">{s.value}</div>
                <div className="lp-stat-label">{s.label}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   PAGE PRINCIPALE
───────────────────────────────────────────── */
export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberSession: false },
  })

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true)
    setLoginError(null)

    // Simulation d'un appel API (délai réaliste)
    await new Promise((r) => setTimeout(r, 700))

    // Détection automatique du rôle (RG — sans sélection manuelle)
    const user = authenticateUser(data.email, data.password)

    if (!user) {
      setLoginError("Adresse e-mail ou mot de passe incorrect.")
      setIsSubmitting(false)
      return
    }

    // Redirection selon le rôle détecté automatiquement
    if (user.role === "enseignant") {
      router.push("/teacher")
    } else {
      router.push("/student")
    }
  }

  return (
    <>
      <style>{pageStyles}</style>
      <div className="login-page">

        {/* ══ GAUCHE — Formulaire ══ */}
        <div className="lp-left">
          <div className={`lp-left-inner ${mounted ? "lp-anim-left" : ""}`}>

            {/* Logo */}
            <div className="lp-logo">
              <div className="lp-logo-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div className="lp-logo-text">
                PT58 <span>Quiz</span> Platform
              </div>
            </div>

            <h1 className="lp-heading">Bon retour 👋</h1>
            <p className="lp-subheading">
              Continuez votre parcours d&apos;apprentissage et relevez de nouveaux défis.
            </p>

            {/* Indicateur de rôle auto */}
            <div
              style={{
                marginBottom: "20px",
                padding: "10px 14px",
                borderRadius: "10px",
                background: "#EFF6FF",
                border: "1px solid #BFDBFE",
                fontSize: "0.78rem",
                color: "#1D4ED8",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Zap size={13} />
              <span>Le rôle est détecté automatiquement à la connexion.</span>
            </div>

            {/* Formulaire */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="lp-form-gap">

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <label className="lp-field-label" htmlFor="lp-email">
                        Adresse e-mail
                      </label>
                      <FormControl>
                        <div className="lp-input-wrap">
                          <Mail className="lp-input-icon" size={17} />
                          <input
                            {...field}
                            id="lp-email"
                            type="email"
                            placeholder="vous@exemple.com"
                            className="lp-input"
                            autoComplete="email"
                          />
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "5px" }} />
                    </FormItem>
                  )}
                />

                {/* Mot de passe */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "7px" }}>
                        <label className="lp-field-label" htmlFor="lp-password" style={{ marginBottom: 0 }}>
                          Mot de passe
                        </label>
                        <Link href="/auth/forgot-password" className="lp-forgot">
                          Mot de passe oublié ?
                        </Link>
                      </div>
                      <FormControl>
                        <div className="lp-input-wrap">
                          <Lock className="lp-input-icon" size={17} />
                          <input
                            {...field}
                            id="lp-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="lp-input lp-input-pr"
                            autoComplete="current-password"
                          />
                          <button
                            type="button"
                            className="lp-eye-btn"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                          >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "5px" }} />
                    </FormItem>
                  )}
                />

                {/* Se souvenir de moi */}
                <FormField
                  control={form.control}
                  name="rememberSession"
                  render={({ field }) => (
                    <FormItem style={{ margin: "-4px 0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <FormControl>
                          <Checkbox
                            id="lp-remember"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <label htmlFor="lp-remember" className="lp-remember-label">
                          Se souvenir de moi pendant 30 jours
                        </label>
                      </div>
                    </FormItem>
                  )}
                />

                {/* Message d'erreur */}
                {loginError && (
                  <div className="lp-error-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {loginError}
                  </div>
                )}

                {/* Bouton connexion */}
                <button
                  type="submit"
                  id="lp-login-btn"
                  className="lp-btn"
                  disabled={isSubmitting}
                  style={{ marginTop: "4px" }}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="lp-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                        <path d="M12 2 a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                      </svg>
                      Connexion en cours…
                    </>
                  ) : (
                    <>
                      Se connecter
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            </Form>

            {/* Comptes de démonstration */}
            <div
              style={{
                marginTop: "20px",
                padding: "14px",
                borderRadius: "12px",
                background: "#F8FAFC",
                border: "1px solid #E5E7EB",
                fontSize: "0.75rem",
                color: "#6B7280",
              }}
            >
              <p style={{ fontWeight: 600, marginBottom: "6px", color: "#374151" }}>
                Comptes de démonstration :
              </p>
              <p>👨‍🏫 Enseignant : <code style={{ color: "#2563EB" }}>prof@ecole.fr</code> / <code style={{ color: "#2563EB" }}>123456</code></p>
              <p style={{ marginTop: "3px" }}>👩‍🎓 Étudiant : <code style={{ color: "#8B5CF6" }}>sophie.martin@ecole.fr</code> / <code style={{ color: "#8B5CF6" }}>123456</code></p>
            </div>

            {/* Lien inscription */}
            <p className="lp-signup-row">
              Pas encore de compte ?{" "}
              <Link href="/auth/register" className="lp-signup-link">
                Créer un compte gratuitement
              </Link>
            </p>

            <p style={{ marginTop: "16px", textAlign: "center", fontSize: "0.72rem", color: "#9CA3AF" }}>
              En vous connectant, vous acceptez nos{" "}
              <span style={{ textDecoration: "underline", cursor: "pointer" }}>Conditions d&apos;utilisation</span>
              {" "}et notre{" "}
              <span style={{ textDecoration: "underline", cursor: "pointer" }}>Politique de confidentialité</span>
            </p>
          </div>
        </div>

        {/* ══ DROITE — Motivation ══ */}
        <MotivationPanel />
      </div>
    </>
  )
}
