import Link from "next/link"
import { ArrowRight, BarChart3, Brain, Clock, Settings2 } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="h-screen w-full bg-[#F8FAFC] text-[#0F172A] font-sans overflow-hidden relative flex items-center justify-center selection:bg-[#7C3AED] selection:text-white">
      
      {/* Background Gradients & Glows */}
      <div className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#2563EB]/10 rounded-full blur-[100px] pointer-events-none" />
      
      <main className="w-full max-w-[1400px] mx-auto px-6 md:px-12 h-full flex flex-col lg:flex-row items-center justify-between gap-16 relative z-10">
        
        {/* Left Side: Typography & CTA */}
        <div className="flex-1 flex flex-col justify-center max-w-2xl">
          
          {/* Main Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-[5.5rem] font-extrabold leading-[1.05] tracking-tight mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            L'excellence <br/>
            académique <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#7C3AED]">
              réinventée.
            </span>
          </h1>

          {/* Supporting Description Blocks */}
          <div className="flex flex-col gap-6 mb-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
            <div className="flex items-start gap-4">
              <div className="w-1 h-full min-h-[40px] bg-[#7C3AED]/50 rounded-full" />
              <p className="text-slate-600 text-lg leading-relaxed max-w-lg font-medium">
                Créez, gérez et automatisez vos évaluations avec une précision chirurgicale. Une interface pensée pour les enseignants exigeants.
              </p>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-1 h-full min-h-[40px] bg-slate-300 rounded-full" />
              <p className="text-slate-500 text-base leading-relaxed max-w-lg">
                Offrez à vos étudiants une expérience d'apprentissage interactive, intuitive et moderne, propulsée par des technologies de pointe.
              </p>
            </div>
          </div>

          {/* Call to Action with Tooltip */}
          <div className="relative inline-block group animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 w-fit">
            
            <Link 
              href="/join"
              className="relative z-10 flex items-center gap-4 bg-[#0F172A] text-white px-8 py-4 rounded-2xl font-bold text-[1.1rem] transition-all duration-300 hover:bg-[#1E293B] hover:scale-[1.02] hover:shadow-[0_10px_30px_rgba(124,58,237,0.3)]"
            >
              Accéder à la plateforme
              <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            {/* Hover Floating Panel */}
            <div className="absolute top-full left-0 mt-4 w-[380px] p-5 rounded-2xl bg-white border border-slate-200 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 z-20 backdrop-blur-xl">
              <div className="absolute -top-2 left-8 w-4 h-4 bg-white border-t border-l border-slate-200 rotate-45" />
              <p className="text-sm text-slate-600 leading-relaxed font-medium">
                Plateforme académique intelligente permettant la création de quiz, l’évaluation automatisée, le suivi des performances et l’amélioration de l’expérience d’apprentissage.
              </p>
            </div>
          </div>

        </div>

        {/* Right Side: Feature Cards Grid */}
        <div className="flex-1 w-full max-w-xl lg:max-w-none relative animate-in fade-in zoom-in-95 duration-1000 delay-500">
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            
            {/* Card 1 */}
            <div className="bg-white border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 rounded-[2rem] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:border-[#7C3AED]/30 hover:shadow-[0_15px_30px_rgba(124,58,237,0.1)] group">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#7C3AED]/10 transition-colors">
                <Settings2 className="w-6 h-6 text-slate-500 group-hover:text-[#7C3AED] transition-colors" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">Gestion experte</h3>
              <p className="text-sm text-slate-500 leading-relaxed">Création de quiz multicritères avec une flexibilité totale.</p>
            </div>

            {/* Card 2 - Offset slightly for asymmetry */}
            <div className="bg-white border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 rounded-[2rem] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:border-[#7C3AED]/30 hover:shadow-[0_15px_30px_rgba(124,58,237,0.1)] group lg:translate-y-8">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#7C3AED]/10 transition-colors">
                <Clock className="w-6 h-6 text-slate-500 group-hover:text-[#7C3AED] transition-colors" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">Temps maîtrisé</h3>
              <p className="text-sm text-slate-500 leading-relaxed">Contraintes temporelles précises pour chaque évaluation.</p>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 rounded-[2rem] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:border-[#7C3AED]/30 hover:shadow-[0_15px_30px_rgba(124,58,237,0.1)] group">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#7C3AED]/10 transition-colors">
                <BarChart3 className="w-6 h-6 text-slate-500 group-hover:text-[#7C3AED] transition-colors" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">Analytique avancée</h3>
              <p className="text-sm text-slate-500 leading-relaxed">Notation automatique et rapports de performance détaillés.</p>
            </div>

            {/* Card 4 - Offset */}
            <div className="bg-white border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 rounded-[2rem] transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] hover:border-[#7C3AED]/30 hover:shadow-[0_15px_30px_rgba(124,58,237,0.1)] group lg:translate-y-8">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#7C3AED]/10 transition-colors">
                <Brain className="w-6 h-6 text-slate-500 group-hover:text-[#7C3AED] transition-colors" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A] mb-2">Expérience fluide</h3>
              <p className="text-sm text-slate-500 leading-relaxed">Interface étudiante intuitive favorisant la concentration.</p>
            </div>

          </div>
        </div>

      </main>
    </div>
  )
}
