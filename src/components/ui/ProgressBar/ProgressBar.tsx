import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './ProgressBar.scss'

export interface ProgressBarProps {
  /** Libellé affiché avant la barre (et lu par les lecteurs d'écran). */
  label: ReactNode
  value: number
  max: number
  /** `success` (vert) : réalisé · `accent` (bleu) : planifié. */
  tone?: 'success' | 'accent'
}

/** Barre de progression native (`<progress>`) précédée de son libellé. */
export function ProgressBar({ label, value, max, tone = 'success' }: ProgressBarProps) {
  return (
    <label className="progress-bar">
      {label} <progress className={cx('progress-bar__meter', tone === 'accent' && 'progress-bar__meter--accent')} value={value} max={max} />
    </label>
  )
}
