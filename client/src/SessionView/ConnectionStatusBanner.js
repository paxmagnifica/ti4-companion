import React from 'react'
import { Box } from '@material-ui/core'
import { Alert } from '@material-ui/lab'

import { useSignalRConnection } from '../signalR'

const MESSAGES = {
  connecting: 'Connecting to server...',
  connected: null,
  reconnecting: 'Reconnecting to server... You may see stale data.',
  disconnected: 'Connection lost. Attempting to reconnect...',
}

const SEVERITY = {
  connecting: 'info',
  connected: null,
  reconnecting: 'warning',
  disconnected: 'error',
}

export function ConnectionStatusBanner() {
  const { state } = useSignalRConnection()

  const message = MESSAGES[state]
  if (message === null) return null

  return (
    <Box mb={2}>
      <Alert severity={SEVERITY[state]} variant="outlined">
        {message}
      </Alert>
    </Box>
  )
}
