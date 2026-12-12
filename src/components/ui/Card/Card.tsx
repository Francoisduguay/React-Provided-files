import type { ReactNode } from 'react'
import './Card.scss'

export interface CardProps {
  /** Élément HTML rendu, selon le sens : `section` (bloc titré), `aside` (panneau latéral)… */
  as?: 'div' | 'section' | 'aside'
  children: ReactNode
}

/** Surface blanche bordée et ombrée qui regroupe un contenu. */
export function Card({ as: Tag = 'div', children }: CardProps) {
  return <Tag className="card">{children}</Tag>
}
