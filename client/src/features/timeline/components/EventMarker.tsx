import type { SvgIconComponent } from '@mui/icons-material'
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined'
import CallOutlinedIcon from '@mui/icons-material/CallOutlined'
import CloseIcon from '@mui/icons-material/Close'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import EditNoteIcon from '@mui/icons-material/EditNote'
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined'
import FilePresentOutlinedIcon from '@mui/icons-material/FilePresentOutlined'
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined'
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined'
import MailOutlinedIcon from '@mui/icons-material/MailOutlined'
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined'
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined'
import ReplyIcon from '@mui/icons-material/Reply'
import Box from '@mui/material/Box'
import type { EventType } from '../types/timeline.types.ts'
import { JOB_STAGE_LABELS } from '../utils/eventLabels.ts'

const ICONS: Record<EventType, SvgIconComponent> = {
  cv_ready: FilePresentOutlinedIcon,
  message_sent: MailOutlinedIcon,
  cv_sent: DescriptionOutlinedIcon,
  cv_received: MarkEmailReadOutlinedIcon,
  recruiter_call: CallOutlinedIcon,
  interview: ForumOutlinedIcon,
  home_assignment: AssignmentOutlinedIcon,
  offer: EmojiEventsOutlinedIcon,
  rejected: CloseIcon,
  no_response: CloseIcon,
  not_relevant: CloseIcon,
  replied: ReplyIcon,
  call: CallOutlinedIcon,
  follow_up_sent: MailOutlinedIcon,
  note: EditNoteIcon,
  connection_requested: PersonAddOutlinedIcon,
  connection_accepted: HowToRegOutlinedIcon,
}

interface EventMarkerProps {
  type: EventType
  // Whether a line leads down to the next event
  withLine: boolean
}

// An event's station on the timeline. The ones that set a job's stage are filled.
export function EventMarker({ type, withLine }: EventMarkerProps) {
  const Icon = ICONS[type]
  const isStage = type in JOB_STAGE_LABELS

  return (
    <Box
      aria-hidden
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: '2px solid',
          borderColor: isStage ? 'primary.main' : 'divider',
          bgcolor: isStage ? 'primary.main' : 'transparent',
          color: isStage ? 'primary.contrastText' : 'text.secondary',
        }}
      >
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      {withLine && <Box sx={{ flexGrow: 1, width: 2, bgcolor: 'divider' }} />}
    </Box>
  )
}
