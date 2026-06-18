"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, GraduationCap, BookOpen } from "lucide-react"
import { registerSchema, type RegisterFormValues } from "@/lib/schemas"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Switch } from "@/components/ui/switch"

/* ─────────────────────────────────────────────
   STYLES
───────────────────────────────────────────── */
const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600&display=swap');

  .reg-page * { box-sizing: border-box; }
  .reg-page {
    min-height: 100vh; display: flex;
    font-family: 'Inter', system-ui, sans-serif;
    background: linear-gradient(145deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%);
  }

  .reg-left {
    display: none;
  }
  @media (min-width: 900px) {
    .reg-left {
      display: flex; flex-direction: column; justify-content: center;
      width: 50%; padding: 60px 64px; position: relative; overflow: hidden;
    }
  }

  .reg-right {
    width: 100%; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    background: #fff; padding: 40px 28px; overflow-y: auto;
  }
  @media (min-width: 900px) {
    .reg-right { width: 50%; padding: 48px 40px; }
  }

  .reg-inner { width: 100%; max-width: 420px; }

  .reg-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 32px; }
  .reg-logo-icon {
    width: 42px; height: 42px; border-radius: 11px;
    background: linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 14px rgba(37,99,235,0.35); flex-shrink: 0;
  }
  .reg-logo-text { font-family: 'Poppins', system-ui; font-size: 1.05rem; font-weight: 700; color: #0F172A; }
  .reg-logo-text span { color: #2563EB; }

  .reg-heading { font-family: 'Poppins', system-ui; font-size: 1.75rem; font-weight: 800; color: #0F172A; letter-spacing: -0.02em; line-height: 1.2; margin: 0 0 6px 0; }
  .reg-sub { font-size: 0.875rem; color: #64748B; margin: 0 0 28px 0; }

  .reg-label { display: block; font-size: 0.8125rem; font-weight: 600; color: #374151; margin-bottom: 6px; }
  .reg-input-wrap { position: relative; }
  .reg-input-icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: #9CA3AF; pointer-events: none; }
  .reg-input {
    width: 100%; padding: 12px 14px 12px 42px; border-radius: 11px;
    border: 1.5px solid #E5E7EB; background: #F9FAFB;
    font-size: 0.875rem; color: #111827; font-family: 'Inter', system-ui;
    outline: none; transition: all 0.2s;
  }
  .reg-input::placeholder { color: #9CA3AF; }
  .reg-input:focus { border-color: #2563EB; background: #fff; box-shadow: 0 0 0 4px rgba(37,99,235,0.1); }
  .reg-input-pr { padding-right: 46px; }
  .reg-eye { position: absolute; right: 13px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #9CA3AF; transition: color 0.2s; display: flex; align-items: center; }
  .reg-eye:hover { color: #2563EB; }

  /* Switch de rôle */
  .reg-role-card {
    border-radius: 14px; padding: 16px; margin-bottom: 4px;
    transition: all 0.25s;
  }
  .reg-role-card.etudiant-active {
    background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(139,92,246,0.06) 100%);
    border: 1.5px solid #C7D2FE;
  }
  .reg-role-card.enseignant-active {
    background: linear-gradient(135deg, rgba(6,182,212,0.06) 0%, rgba(37,99,235,0.06) 100%);
    border: 1.5px solid #BAE6FD;
  }
  .reg-role-card.default {
    background: #F9FAFB;
    border: 1.5px solid #E5E7EB;
  }

  .reg-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 13px 20px; border-radius: 12px; font-size: 0.9375rem; font-weight: 700;
    color: #fff; background: linear-gradient(135deg, #2563EB 0%, #7C3AED 100%);
    border: none; cursor: pointer; font-family: 'Poppins', system-ui;
    transition: all 0.25s; box-shadow: 0 4px 20px rgba(37,99,235,0.35);
  }
  .reg-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(37,99,235,0.45); }
  .reg-btn:active { transform: translateY(0); }
  .reg-btn:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

  .reg-gap { display: flex; flex-direction: column; gap: 16px; }

  @keyframes reg-spin { to { transform: rotate(360deg); } }
  .reg-spin { animation: reg-spin 0.9s linear infinite; }

  /* Left panel */
  .reg-left-blob {
    position: absolute; border-radius: 50%; filter: blur(60px); pointer-events: none;
  }
`

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export default function RegisterPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "etudiant",
    },
  })

  const role = form.watch("role")
  const isEnseignant = role === "enseignant"

  const onSubmit = async (data: RegisterFormValues) => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 800))
    setIsSubmitting(false)
    // En production : appel API d'inscription
    router.push(data.role === "enseignant" ? "/teacher" : "/student")
  }

  return (
    <>
      <style>{pageStyles}</style>

      <div className="reg-page">

        {/* ══ GAUCHE — Visuel ══ */}
        <div className="reg-left">
          {/* Blobs */}
          <div
            className="reg-left-blob"
            style={{
              width: 400, height: 400, top: -80, right: -60,
              background: "radial-gradient(circle, rgba(37,99,235,0.4) 0%, transparent 70%)",
            }}
          />
          <div
            className="reg-left-blob"
            style={{
              width: 300, height: 300, bottom: -60, left: -40,
              background: "radial-gradient(circle, rgba(6,182,212,0.3) 0%, transparent 70%)",
            }}
          />
          {/* Grid */}
          <div
            style={{
              position: "absolute", inset: 0, opacity: 0.04,
              backgroundImage: "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
              backgroundSize: "52px 52px", pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative", zIndex: 2 }}>
            <div
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "5px 14px", borderRadius: 99,
                background: "rgba(37,99,235,0.2)", border: "1px solid rgba(99,102,241,0.35)",
                fontSize: "0.75rem", fontWeight: 700, color: "#A5B4FC",
                letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 24,
              }}
            >
              Rejoindre la plateforme
            </div>

            <h2
              style={{
                fontFamily: "'Poppins', system-ui", fontSize: "2.5rem", fontWeight: 900,
                color: "#fff", lineHeight: 1.1, letterSpacing: "-0.03em", margin: "0 0 20px",
              }}
            >
              Commencez votre{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, #60A5FA 0%, #06B6D4 50%, #A78BFA 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                aventure.
              </span>
            </h2>
            <p style={{ color: "#94A3B8", fontSize: "1rem", lineHeight: 1.75, maxWidth: 380 }}>
              Créez votre compte en quelques secondes et rejoignez des centaines
              d&apos;enseignants et d&apos;étudiants sur la plateforme.
            </p>

            {/* Bullet points */}
            <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                "Évaluations nominatives sans code d'accès",
                "Résultats immédiats et analyses détaillées",
                "Reprise de session en cas de déconnexion",
              ].map((t) => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, color: "#94A3B8", fontSize: "0.85rem" }}>
                  <div
                    style={{
                      width: 20, height: 20, borderRadius: 6,
                      background: "rgba(37,99,235,0.2)",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}
                  >
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  {t}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══ DROITE — Formulaire ══ */}
        <div className="reg-right">
          <div className="reg-inner">

            {/* Logo */}
            <div className="reg-logo">
              <div className="reg-logo-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <div className="reg-logo-text">PT58 <span>Quiz</span></div>
            </div>

            <h1 className="reg-heading">Créer un compte</h1>
            <p className="reg-sub">Rejoignez la plateforme d&apos;évaluation académique.</p>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="reg-gap">

                {/* ── Sélection du rôle avec Radix Switch ── */}
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <label className="reg-label">Je suis…</label>
                      <div
                        className={`reg-role-card ${isEnseignant ? "enseignant-active" : "etudiant-active"}`}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                          {/* Option Étudiant */}
                          <div
                            style={{
                              display: "flex", alignItems: "center", gap: 8,
                              opacity: isEnseignant ? 0.4 : 1, transition: "opacity 0.2s",
                            }}
                          >
                            <div
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: isEnseignant ? "#F1F5F9" : "rgba(37,99,235,0.12)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.2s",
                              }}
                            >
                              <GraduationCap size={16} color={isEnseignant ? "#94A3B8" : "#2563EB"} />
                            </div>
                            <div>
                              <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#0F172A", margin: 0 }}>
                                Étudiant
                              </p>
                              <p style={{ fontSize: "0.7rem", color: "#64748B", margin: 0 }}>
                                Passer des quiz
                              </p>
                            </div>
                          </div>

                          {/* Switch Radix (via Shadcn) */}
                          <FormControl>
                            <Switch
                              id="role-switch"
                              checked={isEnseignant}
                              onCheckedChange={(checked) =>
                                field.onChange(checked ? "enseignant" : "etudiant")
                              }
                              aria-label="Basculer entre Étudiant et Enseignant"
                            />
                          </FormControl>

                          {/* Option Enseignant */}
                          <div
                            style={{
                              display: "flex", alignItems: "center", gap: 8,
                              opacity: isEnseignant ? 1 : 0.4, transition: "opacity 0.2s",
                            }}
                          >
                            <div
                              style={{
                                width: 32, height: 32, borderRadius: 8,
                                background: isEnseignant ? "rgba(6,182,212,0.12)" : "#F1F5F9",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.2s",
                              }}
                            >
                              <BookOpen size={16} color={isEnseignant ? "#06B6D4" : "#94A3B8"} />
                            </div>
                            <div>
                              <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#0F172A", margin: 0 }}>
                                Enseignant
                              </p>
                              <p style={{ fontSize: "0.7rem", color: "#64748B", margin: 0 }}>
                                Créer des quiz
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Badge rôle sélectionné */}
                        <div
                          style={{
                            marginTop: 10, textAlign: "center", fontSize: "0.72rem", fontWeight: 600,
                            color: isEnseignant ? "#0891B2" : "#2563EB",
                          }}
                        >
                          {isEnseignant ? "👨‍🏫 Compte Enseignant sélectionné" : "👩‍🎓 Compte Étudiant sélectionné"}
                        </div>
                      </div>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444" }} />
                    </FormItem>
                  )}
                />

                {/* Nom complet */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <label className="reg-label" htmlFor="reg-name">Nom complet</label>
                      <FormControl>
                        <div className="reg-input-wrap">
                          <User size={16} className="reg-input-icon" />
                          <input
                            {...field}
                            id="reg-name"
                            type="text"
                            placeholder="Jean Dupont"
                            className="reg-input"
                            autoComplete="name"
                          />
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: 4 }} />
                    </FormItem>
                  )}
                />

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <label className="reg-label" htmlFor="reg-email">Adresse e-mail</label>
                      <FormControl>
                        <div className="reg-input-wrap">
                          <Mail size={16} className="reg-input-icon" />
                          <input
                            {...field}
                            id="reg-email"
                            type="email"
                            placeholder="vous@exemple.com"
                            className="reg-input"
                            autoComplete="email"
                          />
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: 4 }} />
                    </FormItem>
                  )}
                />

                {/* Mot de passe */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <label className="reg-label" htmlFor="reg-pass">Mot de passe</label>
                      <FormControl>
                        <div className="reg-input-wrap">
                          <Lock size={16} className="reg-input-icon" />
                          <input
                            {...field}
                            id="reg-pass"
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="reg-input reg-input-pr"
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            className="reg-eye"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Masquer" : "Afficher"}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: 4 }} />
                    </FormItem>
                  )}
                />

                {/* Confirmer mot de passe */}
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <label className="reg-label" htmlFor="reg-confirm">Confirmer le mot de passe</label>
                      <FormControl>
                        <div className="reg-input-wrap">
                          <Lock size={16} className="reg-input-icon" />
                          <input
                            {...field}
                            id="reg-confirm"
                            type={showConfirm ? "text" : "password"}
                            placeholder="••••••••"
                            className="reg-input reg-input-pr"
                            autoComplete="new-password"
                          />
                          <button
                            type="button"
                            className="reg-eye"
                            onClick={() => setShowConfirm((v) => !v)}
                            aria-label={showConfirm ? "Masquer" : "Afficher"}
                          >
                            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: 4 }} />
                    </FormItem>
                  )}
                />

                {/* Bouton créer */}
                <button
                  type="submit"
                  id="reg-submit-btn"
                  className="reg-btn"
                  disabled={isSubmitting}
                  style={{ marginTop: 4 }}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="reg-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                        <path d="M12 2 a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                      </svg>
                      Création du compte…
                    </>
                  ) : (
                    <>
                      Créer mon compte {isEnseignant ? "Enseignant" : "Étudiant"}
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            </Form>

            {/* Lien connexion */}
            <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#6B7280", marginTop: 24 }}>
              Déjà inscrit ?{" "}
              <Link
                href="/auth"
                style={{ color: "#2563EB", fontWeight: 700, textDecoration: "none" }}
              >
                Se connecter
              </Link>
            </p>

            <p style={{ textAlign: "center", fontSize: "0.72rem", color: "#9CA3AF", marginTop: 16 }}>
              En créant un compte, vous acceptez nos{" "}
              <span style={{ textDecoration: "underline", cursor: "pointer" }}>Conditions d&apos;utilisation</span>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
