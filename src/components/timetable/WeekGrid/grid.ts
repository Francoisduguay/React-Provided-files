// Géométrie de la grille de la semaine, partagée par WeekGrid et CourseSlot (miroir de _grid.scss).

/** Première heure affichée. */
export const FIRST_HOUR = 8
/** Heure de fin de la grille. */
export const LAST_HOUR = 20

/** Position verticale d'un instant dans la grille, en quarts d'heure depuis FIRST_HOUR. */
export function quarterOf(iso: string): number {
  const d = new Date(iso)
  return (d.getHours() - FIRST_HOUR) * 4 + Math.round(d.getMinutes() / 15)
}
