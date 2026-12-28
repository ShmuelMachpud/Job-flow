import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { Link } from 'react-router'

// Moves between the two lists that share one link in the navigation
export function PeopleTabs({ value }: { value: 'contacts' | 'companies' }) {
  return (
    <Tabs value={value} component="nav" aria-label="אנשים וחברות">
      <Tab value="contacts" label="אנשי קשר" component={Link} to="/contacts" />
      <Tab value="companies" label="חברות" component={Link} to="/companies" />
    </Tabs>
  )
}
