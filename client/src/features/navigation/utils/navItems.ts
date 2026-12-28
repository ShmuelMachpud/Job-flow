import ChecklistIcon from '@mui/icons-material/Checklist'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'

// paths are all the pages that belong to the link
export const NAV_ITEMS = [
  { to: '/jobs', paths: ['/jobs'], label: 'משרות', Icon: WorkOutlinedIcon },
  { to: '/tasks', paths: ['/tasks'], label: 'משימות', Icon: ChecklistIcon },
  {
    to: '/platforms',
    paths: ['/platforms', '/publications'],
    label: 'פלטפורמות',
    Icon: TravelExploreIcon,
  },
  {
    to: '/contacts',
    paths: ['/contacts', '/companies'],
    label: 'אנשים וחברות',
    Icon: PeopleOutlinedIcon,
  },
  { to: '/cvs', paths: ['/cvs'], label: 'קורות חיים', Icon: DescriptionOutlinedIcon },
]
