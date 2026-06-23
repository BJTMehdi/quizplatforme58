"use client"

import { StudentSidebar } from "@/components/student-sidebar"
import { usePathname } from "next/navigation"

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isQuizPage = pathname?.includes("/student/quiz/")

  if (isQuizPage) {
    return (
      <div className="min-h-screen bg-slate-50">
        {children}
      </div>
    )
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <StudentSidebar />
      <div className="pt58-main">
        {children}
      </div>
    </div>
  )
}
