"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { 
  User, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldAlert,
  BookOpen, TrendingUp, MessageSquare, Calendar, GraduationCap
} from "lucide-react"
import { registerSchema, type RegisterFormValues } from "@/lib/schemas"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

export default function RoleRegisterPage() {
  const router = useRouter()
  const params = useParams()
  const roleFromUrl = params.role as string 
  
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [isCheckingRole, setIsCheckingRole] = useState(true)
  const [roleError, setRoleError] = useState<string | null>(null)
  const [correctRole, setCorrectRole] = useState<string | null>(null)

  useEffect(() => {
    const storedRole = localStorage.getItem('selectedRole')
    if (!storedRole) {
      localStorage.setItem('selectedRole', roleFromUrl)
      setIsCheckingRole(false)
      return
    }
    if (storedRole !== roleFromUrl) {
      setRoleError(roleFromUrl === 'teacher' 
        ? "Cette page d'inscription est réservée aux enseignants."
        : "Cette page d'inscription est réservée aux étudiants."
      )
      setCorrectRole(storedRole)
    }
    setIsCheckingRole(false)
  }, [roleFromUrl, router])

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", acceptTerms: false },
  })

  const onSubmit = async (data: RegisterFormValues) => {
    setIsSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    // Simulate register
    if (roleFromUrl === "teacher") {
      router.push("/teacher")
    } else {
      router.push("/student")
    }
  }

  if (isCheckingRole) {
    return <div className="h-screen w-full bg-[#F8FAFC] overflow-hidden" /> 
  }

  if (roleError && correctRole) {
    return (
      <div className="h-screen w-full overflow-hidden flex items-center justify-center bg-[#F8FAFC] font-sans p-6">
        <div className="w-full max-w-[500px] bg-white rounded-3xl shadow-xl p-10 text-center border border-slate-100 animate-in fade-in zoom-in-95">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-red-100">
            <ShieldAlert size={36} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Accès Restreint</h2>
          <p className="text-slate-600 mb-10 text-lg">{roleError}</p>
          <button
            onClick={() => router.push(`/auth/${correctRole}/register`)}
            className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all text-[1.05rem]"
          >
            Aller à la page {correctRole === 'teacher' ? 'Enseignant' : 'Étudiant'}
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    )
  }

  const isTeacher = roleFromUrl === 'teacher'

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col md:flex-row bg-[#F8FAFC] font-sans selection:bg-[#2563EB] selection:text-white">
      
      {/* ══ LEFT SIDE: Register Form (40%) ══ */}
      <div className="w-full md:w-[40%] h-full flex items-center justify-center p-4 sm:p-6 relative z-10">
        
        {/* Form Card */}
        <div className="w-full max-w-[560px] bg-white rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6 sm:p-8 animate-in fade-in slide-in-from-left-4 duration-500">
          
          <div className="mb-6 flex flex-col items-center text-center">
            <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                <GraduationCap size={22} className="text-white" fill="currentColor" />
              </div>
              <span className="font-extrabold text-xl text-slate-900 tracking-tight">Portail Scolaire</span>
            </Link>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
              Créer un compte {isTeacher ? "Enseignant" : "Étudiant"}
            </h1>
            <p className="text-slate-500 text-[0.9rem]">
              Rejoignez la plateforme et commencez dès aujourd'hui.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nom */}
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <label className="block text-[0.85rem] font-bold text-slate-700 mb-1.5">Nom complet</label>
                    <FormControl>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          {...field}
                          type="text"
                          placeholder="Jean Dupont"
                          className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[0.95rem] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 mt-1" />
                  </FormItem>
                )} />

                {/* Email */}
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <label className="block text-[0.85rem] font-bold text-slate-700 mb-1.5">Adresse e-mail</label>
                    <FormControl>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          {...field}
                          type="email"
                          placeholder="vous@ecole.fr"
                          className="w-full pl-10 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[0.95rem] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 mt-1" />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mot de passe */}
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <label className="block text-[0.85rem] font-bold text-slate-700 mb-1.5">Mot de passe</label>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          {...field}
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[0.95rem] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 mt-1" />
                  </FormItem>
                )} />

                {/* Confirmer */}
                <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                  <FormItem>
                    <label className="block text-[0.85rem] font-bold text-slate-700 mb-1.5">Confirmer</label>
                    <FormControl>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          {...field}
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[0.95rem] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs text-red-500 mt-1" />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="acceptTerms" render={({ field }) => (
                <FormItem className="flex items-start gap-2.5 space-y-0 pt-2">
                  <FormControl>
                    <Checkbox 
                      checked={field.value} 
                      onCheckedChange={field.onChange} 
                      className="w-4 h-4 mt-0.5 rounded-[4px] border-slate-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600" 
                    />
                  </FormControl>
                  <label className="text-[0.85rem] font-medium text-slate-600 cursor-pointer select-none leading-tight" onClick={() => field.onChange(!field.value)}>
                    J'accepte les <Link href="/terms" className="text-[#2563EB] hover:underline font-bold">conditions d'utilisation</Link> et la <Link href="/privacy" className="text-[#2563EB] hover:underline font-bold">politique de confidentialité</Link>.
                  </label>
                </FormItem>
              )} />
              {form.formState.errors.acceptTerms && (
                <p className="text-xs text-red-500 mt-1">{form.formState.errors.acceptTerms.message}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 mt-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(37,99,235,0.2)] transition-all disabled:opacity-70 disabled:cursor-not-allowed text-[1rem]"
              >
                {isSubmitting ? "Création en cours..." : "Créer mon compte"}
                {!isSubmitting && <ArrowRight size={18} />}
              </button>
            </form>
          </Form>

          <div className="mt-6 text-center text-[0.9rem] text-slate-500">
            Déjà inscrit ?{" "}
            <Link href={`/auth/${roleFromUrl}/login`} className="text-[#2563EB] font-bold hover:underline">Se connecter</Link>
          </div>
        </div>

      </div>

      {/* ══ RIGHT SIDE: Presentation (60%) ══ */}
      <div className="hidden md:flex md:w-[60%] h-full relative items-center justify-center p-8 lg:p-12 overflow-hidden bg-[#0F172A]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/90 to-[#7C3AED]/90 z-0" />
        <div className="absolute inset-0 z-0 opacity-10" style={{
          backgroundImage: "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }} />
        
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none z-0" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#0F172A]/30 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none z-0" />

        <div className="relative z-10 w-full max-w-[600px] text-white animate-in fade-in slide-in-from-right-8 duration-700">
          
          <h2 className="text-3xl lg:text-4xl font-extrabold leading-[1.15] mb-5 tracking-tight">
            Gérez vos activités académiques sur une <span className="text-blue-200">plateforme éducative moderne.</span>
          </h2>
          
          <p className="text-blue-50 text-[0.95rem] lg:text-base leading-relaxed mb-8 max-w-[500px]">
            Conçue sur mesure pour les étudiants et les enseignants, notre plateforme centralise la gestion scolaire, facilite la communication et optimise l'apprentissage au quotidien.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 transition-transform hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <BookOpen className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[0.95rem] mb-0.5">Accès aux Ressources</h3>
                <p className="text-blue-100 text-[0.8rem] leading-snug">Consultez vos supports de cours facilement.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 transition-transform hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <TrendingUp className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[0.95rem] mb-0.5">Suivi de Progression</h3>
                <p className="text-blue-100 text-[0.8rem] leading-snug">Visualisez votre parcours académique.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 transition-transform hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <MessageSquare className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[0.95rem] mb-0.5">Communication</h3>
                <p className="text-blue-100 text-[0.8rem] leading-snug">Échangez avec l'équipe pédagogique.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 transition-transform hover:-translate-y-1">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Calendar className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[0.95rem] mb-0.5">Annonces & Activités</h3>
                <p className="text-blue-100 text-[0.8rem] leading-snug">Ne manquez aucun événement important.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
