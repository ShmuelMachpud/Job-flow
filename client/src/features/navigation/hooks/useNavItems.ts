import { useLocation } from 'react-router'
import { useDueTaskCount } from '../../tasks/hooks/useTasks.ts'
import { NAV_ITEMS } from '../utils/navItems.ts'

// The main links, with the one that is open now and how much waits in each
export function useNavItems() {
  const { pathname } = useLocation()
  const dueTaskCount = useDueTaskCount()

  return NAV_ITEMS.map((item) => ({
    ...item,
    isCurrent: item.paths.some((path) => pathname === path || pathname.startsWith(`${path}/`)),
    // Today's tasks are counted on their own link
    count: item.to === '/tasks' ? dueTaskCount : 0,
  }))
}
