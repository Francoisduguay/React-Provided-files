import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Text.scss'

export interface TextProps {
  /** Élément HTML rendu : `p` pour un paragraphe, `span` dans une ligne, `div` pour un bloc. */
  as?: 'p' | 'span' | 'div'
  /** `muted` : texte secondaire (aide, détail, compteur). */
  tone?: 'default' | 'muted'
  /** `small` : texte de détail. */
  size?: 'medium' | 'small'
  children: ReactNode
}

/** Texte courant avec ses variantes de couleur et de taille, sans classe CSS dans les pages. */
export function Text({ as: Tag = 'span', tone = 'default', size = 'medium', children }: TextProps) {
  const className = cx(tone === 'muted' && 'text--muted', size === 'small' && 'text--small')
  return <Tag className={className || undefined}>{children}</Tag>
}
