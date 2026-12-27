import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import ChecklistIcon from '@mui/icons-material/Checklist'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'

export const NAV_ITEMS = [
  { to: '/jobs', label: 'משרות', Icon: WorkOutlinedIcon },
  { to: '/tasks', label: 'משימות', Icon: ChecklistIcon },
  { to: '/platforms', label: 'פלטפורמות', Icon: TravelExploreIcon },
  { to: '/contacts', label: 'אנשי קשר', Icon: PeopleOutlinedIcon },
  { to: '/companies', label: 'חברות', Icon: BusinessOutlinedIcon },
]
