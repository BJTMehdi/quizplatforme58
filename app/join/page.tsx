"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, GraduationCap, Users, ArrowRight } from "lucide-react"

export default function OnboardingRoleSelection() {
  const [selectedRole, setSelectedRole] = useState<'teacher' | 'student' | null>(null)
  const router = useRouter()

  const handleContinue = () => {
    if (selectedRole) {
      localStorage.setItem('selectedRole', selectedRole)
      router.push(`/auth/${selectedRole}/login`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8FAFC] font-sans selection:bg-[#7C3AED] selection:text-white">
      
      {/* Header/Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] p-1.5 rounded-xl shadow-sm">
           <svg width="22" height="22" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
             <path d="M12 2L2 7l10 5 10-5-10-5z" />
             <path d="M2 17l10 5 10-5" />
             <path d="M2 12l10 5 10-5" />
           </svg>
        </div>
        <span className="font-extrabold text-[1.4rem] tracking-tight text-[#0F172A]" style={{ fontFamily: "Georgia, serif" }}>
          PT58 Quiz
        </span>
      </div>

      <h1 className="text-4xl md:text-[3.2rem] font-extrabold text-[#0F172A] mb-4 text-center tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
        Créez votre compte PT58
      </h1>
      <p className="text-[#64748B] mb-12 text-center text-[1.05rem]">
        Choisissez votre profil pour obtenir l'expérience la plus adaptée.
      </p>

      {/* Cards Container */}
      <div className="grid md:grid-cols-2 gap-6 w-full max-w-[58rem] mb-12">
        
        {/* Card: Enseignant */}
        <button
          onClick={() => setSelectedRole('teacher')}
          className={`relative p-8 rounded-[2rem] border-[1.5px] text-left transition-all duration-300 bg-white group overflow-hidden ${
            selectedRole === 'teacher' 
              ? 'border-[#7C3AED] shadow-[0_20px_50px_-15px_rgba(124,58,237,0.15)]' 
              : 'border-transparent shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
          }`}
        >
          {/* Top highlight line */}
          <div className={`absolute top-0 left-0 w-full h-2 transition-colors ${
            selectedRole === 'teacher' ? 'bg-[#7C3AED]' : 'bg-transparent'
          }`} />

          {/* Radio Indicator */}
          <div className="absolute top-6 right-6">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
              selectedRole === 'teacher' ? 'border-[#7C3AED] bg-[#F5F3FF]' : 'border-gray-200'
            }`}>
              {selectedRole === 'teacher' && <div className="w-3 h-3 bg-[#7C3AED] rounded-full shadow-sm" />}
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start mt-2">
            {/* Icon/Illustration */}
            <div className="w-[110px] h-[110px] bg-[#F5F3FF] rounded-[1.2rem] shrink-0 flex items-center justify-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
              <GraduationCap className="w-14 h-14 text-[#7C3AED]" strokeWidth={1.5} />
            </div>

            <div className="pt-2">
              <h2 className="text-[1.7rem] font-extrabold text-[#0F172A] mb-2 tracking-tight" style={{ fontFamily: "Georgia, serif" }}>Enseignant</h2>
              <p className="text-[#64748B] mb-6 text-[0.95rem] leading-relaxed pr-8">
                Lancez vos évaluations avec un parcours guidé et commencez à enseigner.
              </p>

              <ul className="space-y-3.5">
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#7C3AED] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Création guidée en 6 étapes
                </li>
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#7C3AED] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Configuration et notes
                </li>
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#7C3AED] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Tableau de bord et analyses
                </li>
              </ul>
            </div>
          </div>
        </button>

        {/* Card: Étudiant */}
        <button
          onClick={() => setSelectedRole('student')}
          className={`relative p-8 rounded-[2rem] border-[1.5px] text-left transition-all duration-300 bg-white group overflow-hidden ${
            selectedRole === 'student' 
              ? 'border-[#2563EB] shadow-[0_20px_50px_-15px_rgba(37,99,235,0.15)]' 
              : 'border-transparent shadow-[0_4px_25px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
          }`}
        >
          {/* Top highlight line */}
          <div className={`absolute top-0 left-0 w-full h-2 transition-colors ${
            selectedRole === 'student' ? 'bg-[#2563EB]' : 'bg-transparent'
          }`} />

          {/* Radio Indicator */}
          <div className="absolute top-6 right-6">
            <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
              selectedRole === 'student' ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-gray-200'
            }`}>
              {selectedRole === 'student' && <div className="w-3 h-3 bg-[#2563EB] rounded-full shadow-sm" />}
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start mt-2">
            {/* Icon/Illustration */}
            <div className="w-[110px] h-[110px] bg-[#EFF6FF] rounded-[1.2rem] shrink-0 flex items-center justify-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
               <Users className="w-14 h-14 text-[#2563EB]" strokeWidth={1.5} />
            </div>

            <div className="pt-2">
              <h2 className="text-[1.7rem] font-extrabold text-[#0F172A] mb-2 tracking-tight" style={{ fontFamily: "Georgia, serif" }}>Étudiant</h2>
              <p className="text-[#64748B] mb-6 text-[0.95rem] leading-relaxed pr-8">
                Créez votre compte rapidement avec une inscription simplifiée.
              </p>

              <ul className="space-y-3.5">
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#2563EB] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Inscription simple et rapide
                </li>
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#2563EB] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Suivi des notes
                </li>
                <li className="flex items-center gap-3 text-sm text-[#334155] font-bold">
                  <div className="bg-[#2563EB] rounded-full p-0.5">
                    <Check className="w-3 h-3 text-white stroke-[4]" />
                  </div>
                  Accès aux évaluations
                </li>
              </ul>
            </div>
          </div>
        </button>
      </div>

      {/* Action Button */}
      <button
        onClick={handleContinue}
        disabled={!selectedRole}
        className={`flex items-center justify-center gap-3 w-full max-w-[28rem] py-4 rounded-[1.2rem] font-bold text-[1.1rem] text-white transition-all duration-300 ${
          selectedRole 
            ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] shadow-[0_10px_20px_rgba(124,58,237,0.25)] hover:shadow-[0_15px_30px_rgba(124,58,237,0.35)] hover:-translate-y-0.5 cursor-pointer' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        Continuer <ArrowRight className="w-5 h-5" strokeWidth={3} />
      </button>

      {/* Footer Link */}
      <div className="mt-8 text-sm text-[#64748B]">
        Vous avez déjà un compte ? <Link href="/auth" className="text-[#7C3AED] font-bold hover:underline underline-offset-4 decoration-2">Se connecter</Link>
      </div>
    </div>
  )
}
