import { StudentSidebar } from "@/components/student-sidebar"

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <StudentSidebar />
      <div className="pt58-main">
        {children}
      </div>
    </div>
  )
}
