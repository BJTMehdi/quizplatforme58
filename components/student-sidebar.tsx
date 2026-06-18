"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  BookOpen,
  History,
  Trophy,
  Brain,
  LogOut,
  Bell,
  GraduationCap,
} from "lucide-react"

interface NavItem {
  href: string
  icon: React.ReactNode
  label: string
  exact?: boolean
}

const NAV: NavItem[] = [
  { href: "/student",         icon: <LayoutDashboard className="h-[18px] w-[18px]" />, label: "Tableau de bord",  exact: true },
  { href: "/student/results", icon: <History className="h-[18px] w-[18px]" />,         label: "Mes résultats" },
  { href: "/student/grades",  icon: <Trophy className="h-[18px] w-[18px]" />,          label: "Notes et stats" },
]

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  return (
    <Link href={item.href} className={`pt58-sidebar-item ${isActive ? "active" : ""}`}>
      <span style={{ color: isActive ? "#818CF8" : undefined }}>{item.icon}</span>
      <span className="flex-1 truncate">{item.label}</span>
    </Link>
  )
}

export function StudentSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  return (
    <aside className="pt58-sidebar">
      {/* Logo */}
      <div className="pt58-sidebar-logo">
        <Link href="/student" className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
              boxShadow: "0 4px 12px rgba(79,70,229,0.4)",
            }}
          >
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-none" style={{ color: "#F1F5F9", fontFamily: "'Poppins', system-ui" }}>
              PT58 Quiz
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: "#475569" }}>Espace Étudiant</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="pt58-sidebar-nav">
        <div className="pt58-sidebar-section-label">Menu</div>
        {NAV.map((item) => (
          <NavLink key={item.href} item={item} isActive={isActive(item)} />
        ))}
      </nav>

      {/* Info card */}
      <div
        className="mx-3 mb-3 rounded-xl p-3"
        style={{ background: "rgba(79,70,229,0.1)", border: "1px solid rgba(79,70,229,0.18)" }}
      >
        <div className="flex items-center gap-2 mb-1.5">
          <GraduationCap className="h-4 w-4 flex-shrink-0" style={{ color: "#818CF8" }} />
          <p className="text-xs font-semibold" style={{ color: "#C7D2FE" }}>Quiz en cours</p>
        </div>
        <p className="text-[11px]" style={{ color: "#6366F1" }}>
          Mathématiques — expire dans 3 jours
        </p>
      </div>

      {/* User footer */}
      <div className="pt58-sidebar-footer">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #06B6D4, #4F46E5)" }}
          >
            E
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "#E2E8F0" }}>Étudiant</p>
            <p className="text-xs truncate" style={{ color: "#475569" }}>etudiant@ecole.fr</p>
          </div>
          <button
            onClick={() => router.push("/auth")}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            title="Déconnexion"
          >
            <LogOut className="h-4 w-4" style={{ color: "#475569" }} />
          </button>
        </div>
      </div>
    </aside>
  )
}
