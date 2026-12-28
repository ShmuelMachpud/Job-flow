import { KINDS } from '../../../shared/utils/kinds.ts'

// paths are all the pages that belong to the link
export const NAV_ITEMS = [
  { to: '/jobs', paths: ['/jobs'], label: 'משרות', Icon: KINDS.job.Icon },
  { to: '/tasks', paths: ['/tasks'], label: 'משימות', Icon: KINDS.task.Icon },
  {
    to: '/platforms',
    paths: ['/platforms', '/publications'],
    label: 'פלטפורמות',
    Icon: KINDS.platform.Icon,
  },
  {
    to: '/contacts',
    paths: ['/contacts', '/companies'],
    label: 'אנשים וחברות',
    Icon: KINDS.contact.Icon,
  },
  { to: '/cvs', paths: ['/cvs'], label: 'קורות חיים', Icon: KINDS.cv.Icon },
]
