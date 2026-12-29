import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import BlockIcon from '@mui/icons-material/Block'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import HighlightOffIcon from '@mui/icons-material/HighlightOff'
import HourglassDisabledIcon from '@mui/icons-material/HourglassDisabled'
import OutboxOutlinedIcon from '@mui/icons-material/OutboxOutlined'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import SendIcon from '@mui/icons-material/Send'
import type { SvgIconComponent } from '@mui/icons-material'
import type { JobStage } from '../../timeline/types/timeline.types.ts'

interface StageStyle {
  Icon: SvgIconComponent
  color: string
  // An icon that points forward, which is left in a right-to-left page
  flip?: boolean
}

// The color says what the stage means, and the icon tells apart stages of the same color
const GRAY = '#6b7a74'
const TO_SEND = '#c07a12'
const WAITING = '#3b7cc4'
const RECEIVED = '#1f8f86'
const TALKING = '#8a62c2'
const OFFER = '#3d8b37'
const REJECTED = '#c23b31'

// none is for the jobs that the user has not applied to
export const STAGE_STYLES: Record<JobStage | 'none', StageStyle> = {
  none: { Icon: RadioButtonUncheckedIcon, color: GRAY },
  cv_ready: { Icon: OutboxOutlinedIcon, color: TO_SEND },
  message_sent: { Icon: ChatBubbleOutlineIcon, color: WAITING },
  cv_sent: { Icon: SendIcon, color: WAITING, flip: true },
  cv_received: { Icon: DoneAllIcon, color: RECEIVED },
  recruiter_call: { Icon: PhoneOutlinedIcon, color: TALKING },
  interview: { Icon: GroupsOutlinedIcon, color: TALKING },
  home_assignment: { Icon: AssignmentOutlinedIcon, color: TALKING },
  offer: { Icon: EmojiEventsOutlinedIcon, color: OFFER },
  rejected: { Icon: HighlightOffIcon, color: REJECTED },
  no_response: { Icon: HourglassDisabledIcon, color: GRAY },
  not_relevant: { Icon: BlockIcon, color: GRAY },
}
