import type { ReactNode } from 'react'
import './Grid.scss'

export interface GridProps {
  children: ReactNode
}

/** Grille de cartes : autant de colonnes (260 px minimum) que la largeur le permet. */
export function Grid({ children }: GridProps) {
  return <div className="grid">{children}</div>
}
