"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Users,
  Settings,
  LogOut,
  Brain,
  PlusCircle,
  GraduationCap,
  Bell,
  ChevronRight,
} from "lucide-react"

interface NavItem {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number | string
  exact?: boolean
}

const PRIMARY_NAV: NavItem[] = [
  {
    href: "/teacher",
    icon: <LayoutDashboard className="h-[18px] w-[18px]" />,
    label: "Tableau de bord",
    exact: true,
  },
  {
    href: "/teacher/quizzes",
    icon: <BookOpen className="h-[18px] w-[18px]" />,
    label: "Gestion des Quiz",
    badge: 3,
  },
  {
    href: "/teacher/quiz/1/results",
    icon: <BarChart3 className="h-[18px] w-[18px]" />,
    label: "Résultats",
  },
  {
    href: "/teacher/students",
    icon: <Users className="h-[18px] w-[18px]" />,
    label: "Étudiants",
    badge: 24,
  },
]

const SECONDARY_NAV: NavItem[] = [
  {
    href: "/teacher/settings",
    icon: <Settings className="h-[18px] w-[18px]" />,
    label: "Paramètres",
  },
]

function NavLink({
  item,
  isActive,
}: {
  item: NavItem
  isActive: boolean
}) {
  return (
    <Link
      href={item.href}
      className={`pt58-sidebar-item ${isActive ? "active" : ""}`}
    >
      <span
        className="flex-shrink-0 transition-colors"
        style={{ color: isActive ? "#818CF8" : undefined }}
      >
        {item.icon}
      </span>
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge !== undefined && (
        <span
          className="flex-shrink-0 flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold"
          style={{
            background: isActive
              ? "rgba(79,70,229,0.4)"
              : "rgba(255,255,255,0.08)",
            color: isActive ? "#C7D2FE" : "#94A3B8",
          }}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

export function TeacherSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href
    return pathname === item.href || pathname.startsWith(item.href + "/")
  }

  const handleLogout = () => {
    router.push("/auth")
  }

  return (
    <aside className="pt58-sidebar">
      {/* ── Logo ───────────────────────────────── */}
      <div className="pt58-sidebar-logo">
        <Link href="/teacher" className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl shadow-lg"
            style={{
              background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
              boxShadow: "0 4px 12px rgba(79,70,229,0.4)",
            }}
          >
            <Brain className="h-5 w-5 text-white" />
          </div>
          <div>
            <p
              className="text-sm font-bold leading-none"
              style={{ color: "#F1F5F9", fontFamily: "'Poppins', system-ui" }}
            >
              PT58 Quiz
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: "#475569" }}>
              Espace Enseignant
            </p>
          </div>
        </Link>
      </div>

      {/* ── Create Quick Action ────────────────── */}
      <div className="px-3 py-3">
        <Link
          href="/teacher/quiz/new"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
          style={{
            background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
            color: "white",
            boxShadow: "0 2px 8px rgba(79,70,229,0.35)",
            fontFamily: "'Poppins', system-ui",
          }}
        >
          <PlusCircle className="h-4 w-4" />
          Nouveau Quiz
        </Link>
      </div>

      {/* ── Primary Navigation ────────────────── */}
      <nav className="pt58-sidebar-nav">
        <div className="pt58-sidebar-section-label">Principal</div>
        {PRIMARY_NAV.map((item) => (
          <NavLink key={item.href} item={item} isActive={isActive(item)} />
        ))}

        <div className="pt58-sidebar-section-label" style={{ marginTop: "8px" }}>
          Système
        </div>
        {SECONDARY_NAV.map((item) => (
          <NavLink key={item.href} item={item} isActive={isActive(item)} />
        ))}
      </nav>

      {/* ── Notification hint ─────────────────── */}
      <div
        className="mx-3 mb-3 rounded-xl p-3 flex items-start gap-3"
        style={{ background: "rgba(79,70,229,0.12)", border: "1px solid rgba(79,70,229,0.2)" }}
      >
        <Bell className="h-4 w-4 flex-shrink-0 mt-0.5" style={{ color: "#818CF8" }} />
        <div>
          <p className="text-xs font-semibold" style={{ color: "#C7D2FE" }}>
            2 quiz expirent bientôt
          </p>
          <p className="text-[11px] mt-0.5" style={{ color: "#6366F1" }}>
            Renouvelez-les avant le 20 juin
          </p>
        </div>
      </div>

      {/* ── User Footer ───────────────────────── */}
      <div className="pt58-sidebar-footer">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{
              background: "linear-gradient(135deg, #4F46E5, #06B6D4)",
            }}
          >
            P
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "#E2E8F0" }}>
              Prof. Dupont
            </p>
            <p className="text-xs truncate" style={{ color: "#475569" }}>
              prof@ecole.fr
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex-shrink-0 p-1.5 rounded-lg transition-colors hover:bg-white/10"
            title="Déconnexion"
          >
            <LogOut className="h-4 w-4" style={{ color: "#475569" }} />
          </button>
        </div>
      </div>
    </aside>
  )
}
