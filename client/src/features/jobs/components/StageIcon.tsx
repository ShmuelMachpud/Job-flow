import type { JobStage } from '../../timeline/types/timeline.types.ts'
import { STAGE_STYLES } from '../utils/stageStyle.ts'

// In the color of the text around it
export function StageIcon({ stage, ...props }: { stage: JobStage | 'none'; className?: string }) {
  const { Icon, flip } = STAGE_STYLES[stage]
  // The class comes from the chip that the icon is in. An inline style is not mirrored for right-to-left
  return <Icon {...props} style={flip ? { transform: 'scaleX(-1)' } : undefined} />
}
