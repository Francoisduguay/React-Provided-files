import type { HoursDto } from '../../../api/timetable'
import { Card } from '../../ui/Card/Card'
import { ProgressBar } from '../../ui/ProgressBar/ProgressBar'
import { Row } from '../../ui/Row/Row'
import { Stack } from '../../ui/Stack/Stack'
import { Text } from '../../ui/Text/Text'

export interface HoursCardProps {
  /** Volumes d'une matière : prévu, planifié, réalisé (en heures). */
  hours: HoursDto
}

/** Avancement d'une matière : heures réalisées et planifiées par rapport au volume prévu. */
export function HoursCard({ hours: h }: HoursCardProps) {
  return (
    <Card>
      <Stack gap="small">
        <Row justify="between">
          <strong>{h.subjectName}</strong>
          <span>
            {h.scheduledHours} h planifiées / {h.plannedHours} h prévues
          </span>
        </Row>
        <ProgressBar label={`Réalisé : ${h.doneHours} h`} value={h.doneHours} max={h.plannedHours} />
        <ProgressBar label="Planifié :" tone="accent" value={h.scheduledHours} max={h.plannedHours} />
        {h.scheduledHours < h.plannedHours && (
          <Text tone="muted" size="small">
            Reste {h.plannedHours - h.scheduledHours} h à placer.
          </Text>
        )}
      </Stack>
    </Card>
  )
}
