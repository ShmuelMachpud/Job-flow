import { useState } from 'react'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { useAgentConnections } from '../hooks/useAgentConnections.ts'
import type { AgentConnection } from '../types/agentAccess.types.ts'
import { getErrorText } from '../utils/agentAccessErrors.ts'
import { AgentConnectionGuide } from './AgentConnectionGuide.tsx'
import { DisconnectDialog } from './DisconnectDialog.tsx'

export function AgentsPage() {
  const { state, retry, disconnect } = useAgentConnections()
  const [disconnecting, setDisconnecting] = useState<AgentConnection | null>(null)

  return (
    <Page
      kind="agent"
      title="סוכנים מחוברים"
      subtitle="סוכן AI שמחובר לחשבון שלך יכול לקרוא, להוסיף ולעדכן. הוא לא יכול למחוק."
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את הסוכנים.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((connection, index) => (
              <ListItem
                key={connection.id}
                divider={index < state.items.length - 1}
                sx={{ gap: 2 }}
              >
                <Monogram name={null} fallback={<SmartToyOutlinedIcon />} />
                <ListItemText
                  primary={<bdi>{connection.clientName}</bdi>}
                  secondary={`חובר ב-${formatDate(connection.connectedDate)} · שימוש אחרון ב-${formatDate(connection.lastUsedDate)}`}
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                />
                <Button color="error" onClick={() => setDisconnecting(connection)}>
                  ניתוק
                </Button>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <AgentConnectionGuide />

      {disconnecting && (
        <DisconnectDialog
          name={disconnecting.clientName}
          onDisconnect={() => disconnect(disconnecting.id)}
          onClose={() => setDisconnecting(null)}
        />
      )}
    </Page>
  )
}
