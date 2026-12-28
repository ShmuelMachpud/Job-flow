import type { ReactNode } from 'react'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogTitle from '@mui/material/DialogTitle'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { useCloseOnBack } from '../../../shared/hooks/useCloseOnBack.ts'
import type { PublicationType } from '../types/publications.types.ts'
import { PUBLICATION_TYPES, TYPE_DESCRIPTIONS, TYPE_LABELS } from '../utils/publicationLabels.ts'

const ICONS: Record<PublicationType, ReactNode> = {
  job: <WorkOutlinedIcon />,
  contact: <PersonOutlinedIcon />,
  other: <LightbulbOutlinedIcon />,
}

interface PublicationTypeDialogProps {
  onSelect: (type: PublicationType) => void
  onClose: () => void
}

// The first step of adding a publication: its type decides which form comes next
export function PublicationTypeDialog({ onSelect, onClose }: PublicationTypeDialogProps) {
  useCloseOnBack(onClose)

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>מה יש בפרסום?</DialogTitle>
      <List sx={{ pt: 0 }}>
        {PUBLICATION_TYPES.map((type) => (
          <ListItem key={type} disablePadding>
            <ListItemButton onClick={() => onSelect(type)} sx={{ px: 3, py: 1.5 }}>
              <ListItemIcon sx={{ color: 'primary.main' }}>{ICONS[type]}</ListItemIcon>
              <ListItemText primary={TYPE_LABELS[type]} secondary={TYPE_DESCRIPTIONS[type]} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <DialogActions>
        <Button onClick={onClose}>ביטול</Button>
      </DialogActions>
    </Dialog>
  )
}
