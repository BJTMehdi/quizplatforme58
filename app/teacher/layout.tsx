import { TeacherSidebar } from "@/components/teacher-sidebar"

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <TeacherSidebar />
      <div className="pt58-main">
        {children}
      </div>
    </div>
  )
}
