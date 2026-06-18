import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PT58 Quiz — Plateforme d\'évaluation scolaire moderne',
  description: 'Créez, gérez et passez des quiz interactifs. Affectation nominative directe, notation canadienne, reprise de session sécurisée.',
  keywords: ['quiz', 'éducation', 'évaluation', 'enseignant', 'étudiant', 'plateforme scolaire'],
  authors: [{ name: 'PT58 Quiz Platform' }],
  openGraph: {
    title: 'PT58 Quiz Platform',
    description: 'Plateforme d\'évaluation académique moderne pour enseignants et étudiants',
    type: 'website',
    locale: 'fr_FR',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
