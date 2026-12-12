import type { ReactNode } from 'react'
import './Alert.scss'

export interface AlertProps {
  /** `error` est annoncée immédiatement aux lecteurs d'écran (role="alert"), les autres poliment (role="status"). */
  tone: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
}

/** Message de retour à l'utilisateur : erreur, confirmation, information ou avertissement. */
export function Alert({ tone, children }: AlertProps) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
