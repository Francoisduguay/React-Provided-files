import type { ConflictDto } from '../../../api/timetable'
import './ConflictList.scss'

export interface ConflictListProps {
  /** Conflits renvoyés par la vérification d'un cours (salle, enseignant, groupe, capacité, volume…). */
  conflicts: ConflictDto[]
}

/** Liste des conflits qui empêchent de placer un cours : code métier + explication. */
export function ConflictList({ conflicts }: ConflictListProps) {
  return (
    <ul className="conflict-list">
      {conflicts.map((c) => (
        <li key={c.code}>
          <strong>{c.code}</strong> — {c.message}
        </li>
      ))}
    </ul>
  )
}
