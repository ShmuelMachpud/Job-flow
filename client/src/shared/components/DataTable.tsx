import type { MouseEvent, ReactNode } from 'react'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router'
import type { Sort } from '../utils/sort.ts'

export interface Column<T, K extends string> {
  key: K
  title: string
  width?: string
  // A column with no order of its own
  unsortable?: boolean
  render: (item: T) => ReactNode
}

interface DataTableProps<T, K extends string> {
  label: string
  items: T[]
  columns: Column<T, K>[]
  sort: Sort<K>
  onSort: (key: K) => void
  // The page that a row opens. One of the cells has a link to it too, for the keyboard.
  getLink: (item: T) => string
}

// A table for wide screens. A list takes its place on the others.
export function DataTable<T extends { id: number }, K extends string>({
  label,
  items,
  columns,
  sort,
  onSort,
  getLink,
}: DataTableProps<T, K>) {
  const navigate = useNavigate()

  const open = (event: MouseEvent, item: T) => {
    // A link inside the row, or text that was just selected
    if ((event.target as Element).closest('a, button') || window.getSelection()?.toString()) return
    const link = getLink(item)
    if (event.ctrlKey || event.metaKey) window.open(link, '_blank')
    else void navigate(link)
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label={label} sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            {columns.map(({ key, title, width, unsortable }) => (
              <TableCell
                key={key}
                sx={{ width, fontWeight: 700, color: 'text.secondary' }}
                sortDirection={sort.key === key ? sort.direction : false}
              >
                {unsortable ? (
                  title
                ) : (
                  <TableSortLabel
                    active={sort.key === key}
                    direction={sort.key === key ? sort.direction : 'asc'}
                    onClick={() => onSort(key)}
                  >
                    {title}
                  </TableSortLabel>
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item) => (
            <TableRow
              key={item.id}
              hover
              onClick={(event) => open(event, item)}
              sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
            >
              {columns.map(({ key, render }) => (
                <TableCell key={key} sx={{ verticalAlign: 'top', overflowWrap: 'anywhere' }}>
                  {render(item)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

// The less important line of a cell
export function CellNote({ children }: { children: ReactNode }) {
  return (
    <Typography variant="body2" component="div" sx={{ color: 'text.secondary' }}>
      {children}
    </Typography>
  )
}
