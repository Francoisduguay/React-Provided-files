import type { ReactNode } from 'react'
import './Field.scss'

export interface FieldProps {
  /** Libellé du champ : il est relié au contrôle (le tout est un `<label>`). */
  label: string
  /** Le contrôle saisi : `<input>`, `<Select>`, `<textarea>`… */
  children: ReactNode
  /** Message d'aide affiché sous le contrôle. */
  hint?: string
  /** Message d'erreur affiché sous le contrôle (remplace visuellement l'aide). */
  error?: string
  /** Libellé et contrôle sur la même ligne, sans habillage (petits nombres, cases à cocher). */
  inline?: boolean
}

/**
 * Champ de formulaire : libellé + contrôle (+ aide / erreur).
 * En mode empilé (par défaut), le contrôle reçoit l'habillage commun (bordure, focus, pleine largeur).
 */
export function Field({ label, children, hint, error, inline = false }: FieldProps) {
  if (inline) {
    return (
      <label>
        {label} {children}
      </label>
    )
  }
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <small className="field__error">{error}</small> : hint && <small className="field__hint">{hint}</small>}
    </label>
  )
}
