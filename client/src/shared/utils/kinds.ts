import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined'
import ChecklistIcon from '@mui/icons-material/Checklist'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'

// What a page or a link is about. Each kind has the same icon and color wherever it appears.
// The colors stand out on both the light and the dark background.
export const KINDS = {
  job: { label: 'משרה', Icon: WorkOutlinedIcon, color: 'var(--mui-palette-primary-main)' },
  task: { label: 'משימה', Icon: ChecklistIcon, color: '#d9553f' },
  contact: { label: 'איש קשר', Icon: PeopleOutlinedIcon, color: '#3b7cc4' },
  company: { label: 'חברה', Icon: BusinessOutlinedIcon, color: '#8a62c2' },
  publication: { label: 'פרסום', Icon: CampaignOutlinedIcon, color: '#b3741a' },
  platform: { label: 'פלטפורמה', Icon: TravelExploreIcon, color: '#2b8a8a' },
  agent: { label: 'סוכן', Icon: SmartToyOutlinedIcon, color: '#6b7a74' },
  cv: { label: 'קורות חיים', Icon: DescriptionOutlinedIcon, color: '#6b7a74' },
}

export type Kind = keyof typeof KINDS
