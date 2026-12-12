import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Alert.scss'

export interface AlertProps {
  /** `error` est annoncée immédiatement aux lecteurs d'écran (role="alert"), les autres poliment (role="status"). */
  tone: 'error' | 'success' | 'info' | 'warning'
  children: ReactNode
  /** Action proposée à droite du message (ex. bouton « Réessayer »). */
  action?: ReactNode
}

/** Message de retour à l'utilisateur : erreur, confirmation, information ou avertissement. */
export function Alert({ tone, children, action }: AlertProps) {
  return (
    <div className={cx('alert', `alert--${tone}`, action !== undefined && 'alert--with-action')} role={tone === 'error' ? 'alert' : 'status'}>
      {action === undefined ? children : <span>{children}</span>}
      {action}
    </div>
  )
}
