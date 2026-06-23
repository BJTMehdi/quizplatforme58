"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { 
  Mail, Lock, Eye, EyeOff, ArrowRight, ShieldAlert,
  BookOpen, TrendingUp, MessageSquare, Calendar, GraduationCap
} from "lucide-react"
import { loginSchema, type LoginFormValues } from "@/lib/schemas"
import { authenticateUser } from "@/lib/quiz-utils"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

export default function RoleLoginPage() {
  const router = useRouter()
  const params = useParams()
  const roleFromUrl = params.role as string 
  
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  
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
        ? "Cette page est réservée aux enseignants."
        : "Cette page est réservée aux étudiants."
      )
      setCorrectRole(storedRole)
    }
    setIsCheckingRole(false)
  }, [roleFromUrl, router])

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberSession: false },
  })

  const onSubmit = async (data: LoginFormValues) => {
    setIsSubmitting(true)
    setLoginError(null)

    await new Promise((r) => setTimeout(r, 700))
    const user = authenticateUser(data.email, data.password)

    if (!user) {
      setLoginError("Adresse e-mail ou mot de passe incorrect.")
      setIsSubmitting(false)
      return
    }

    if ((roleFromUrl === "teacher" && user.role !== "enseignant") || 
        (roleFromUrl === "student" && user.role !== "etudiant")) {
      setLoginError(`Ce compte n'est pas un compte ${roleFromUrl === 'teacher' ? 'Enseignant' : 'Étudiant'}.`)
      setIsSubmitting(false)
      return
    }

    if (user.role === "enseignant") {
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
            onClick={() => router.push(`/auth/${correctRole}/login`)}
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
      
      {/* ══ LEFT SIDE: Login Form (40%) ══ */}
      <div className="w-full md:w-[40%] h-full flex items-center justify-center p-4 sm:p-8 relative z-10">
        
        {/* Form Card */}
        <div className="w-full max-w-[400px] bg-white rounded-[1.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6 sm:p-8 animate-in fade-in slide-in-from-left-4 duration-500">
          
          <div className="mb-6">
            <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shadow-md transition-transform group-hover:scale-105">
                <GraduationCap size={16} className="text-white" fill="currentColor" />
              </div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">Portail Scolaire</span>
            </Link>

            <h1 className="text-2xl font-extrabold text-slate-900 mb-1.5 tracking-tight">
              Connexion {isTeacher ? "Enseignant" : "Étudiant"}
            </h1>
            <p className="text-slate-500 text-[0.85rem]">
              Renseignez vos identifiants pour y accéder.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <label className="block text-[0.8rem] font-bold text-slate-700 mb-1">Adresse e-mail</label>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        {...field}
                        type="email"
                        placeholder="vous@ecole.fr"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-500 mt-0.5" />
                </FormItem>
              )} />

              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[0.8rem] font-bold text-slate-700">Mot de passe</label>
                    <Link href="/auth/forgot-password" className="text-[0.75rem] font-bold text-blue-600 hover:text-blue-800 transition-colors">Oublié ?</Link>
                  </div>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all text-slate-900 placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-500 mt-0.5" />
                </FormItem>
              )} />

              <FormField control={form.control} name="rememberSession" render={({ field }) => (
                <FormItem className="flex items-center gap-2 space-y-0 pt-1">
                  <FormControl>
                    <Checkbox 
                      checked={field.value} 
                      onCheckedChange={field.onChange} 
                      className="w-4 h-4 rounded-[4px] border-slate-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600" 
                    />
                  </FormControl>
                  <label className="text-[0.8rem] font-medium text-slate-600 cursor-pointer select-none" onClick={() => field.onChange(!field.value)}>
                    Se souvenir de moi
                  </label>
                </FormItem>
              )} />

              {loginError && (
                <div className="p-2.5 bg-red-50 border border-red-100 text-red-600 text-[0.8rem] rounded-xl flex items-center gap-2 font-medium">
                  <ShieldAlert size={14} className="shrink-0" />
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 mt-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(37,99,235,0.2)] transition-all disabled:opacity-70 disabled:cursor-not-allowed text-[0.95rem]"
              >
                {isSubmitting ? "Connexion..." : "Se connecter"}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>
          </Form>

          <div className="mt-6 text-center text-[0.85rem] text-slate-500">
            Pas encore de compte ?{" "}
            <Link href={`/auth/${roleFromUrl}/register`} className="text-[#2563EB] font-bold hover:underline">S'inscrire</Link>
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
