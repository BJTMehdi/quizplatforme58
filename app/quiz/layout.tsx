// Layout isolé pour le mode Quiz — aucune sidebar, aucune navigation
// La page enfant occupe 100% de l'écran
export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "contents" }}>
      {children}
    </div>
  )
}
