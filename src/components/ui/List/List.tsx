import type { ReactNode } from 'react'
import './List.scss'

export interface ListProps<T> {
  items: T[]
  /** Clé unique d'un élément. */
  getKey: (item: T) => string
  /** Contenu d'un élément de la liste. */
  renderItem: (item: T) => ReactNode
}

/** Liste simple, sans puces ni retrait. */
export function List<T>({ items, getKey, renderItem }: ListProps<T>) {
  return (
    <ul className="list">
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
