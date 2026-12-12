import type { ReactNode } from 'react'
import './PageHeader.scss'

export interface PageHeaderProps {
  /** Titre de la page (unique `<h1>` de l'écran). */
  title: string
  /** Actions ou filtres affichés à droite du titre. */
  children?: ReactNode
}

/** En-tête de page : titre à gauche, actions à droite, passe à la ligne sur petit écran. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children}
    </div>
  )
}
