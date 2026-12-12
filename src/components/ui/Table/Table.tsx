import type { ReactNode } from 'react'
import { cx } from '../../../utils/cx'
import './Table.scss'

export interface TableColumn<T> {
  /** Identifiant unique de la colonne. */
  key: string
  /** En-tête de colonne ; à omettre pour une colonne d'actions. */
  header?: ReactNode
  /** Contenu de la cellule pour une ligne. */
  render: (row: T) => ReactNode
}

export interface TableProps<T> {
  columns: TableColumn<T>[]
  rows: T[]
  /** Clé unique d'une ligne (identifiant de l'élément). */
  rowKey: (row: T) => string
  /** Cellules resserrées et texte plus petit. */
  compact?: boolean
}

/** Tableau de données décrit par ses colonnes ; défile horizontalement s'il est trop large. */
export function Table<T>({ columns, rows, rowKey, compact = false }: TableProps<T>) {
  return (
    <div className="table-wrap">
      <table className={cx('table', compact && 'table--compact')}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
