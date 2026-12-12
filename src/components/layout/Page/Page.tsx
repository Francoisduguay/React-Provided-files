import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Page.scss'

export interface PageProps {
  /** Contenu centré sur 720 px de large (pages de lecture). */
  narrow?: boolean
  children: ReactNode
}

/** Racine d'une page : empile ses sections avec l'espacement standard. */
export function Page({ narrow = false, children }: PageProps) {
  return <div className={cx('page', narrow && 'page--narrow')}>{children}</div>
}
