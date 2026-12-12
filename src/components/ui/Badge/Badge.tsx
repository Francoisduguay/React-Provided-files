import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Badge.scss'

export interface BadgeProps {
  /** Couleur sémantique de l'étiquette. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
  children: ReactNode
}

/** Petite étiquette arrondie placée à côté d'un texte (rôle, statut…). */
export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={cx('badge', tone !== 'neutral' && `badge--${tone}`)}>{children}</span>
}
