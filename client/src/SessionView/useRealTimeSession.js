import { useEffect } from 'react'

import { useSignalRConnection } from '../signalR'
import useInvalidateQueries from '../useInvalidateQueries'

export const useRealTimeSession = ({ sessionId }) => {
  const { connection: signalRConnection } = useSignalRConnection()
  const invalidateQueries = useInvalidateQueries()

  useEffect(() => {
    if (!signalRConnection) {
      return () => null
    }

    const handler = (sessionEvent) => {
      if (
        // TODO also check if we are currently viewing the session?
        sessionEvent.eventType === 'CommitDraft' &&
        sessionId === sessionEvent.sessionId
      ) {
        window.location.reload()
      }

      invalidateQueries(['session', sessionEvent.sessionId])
    }
    signalRConnection.on('SessionEvent', handler)

    return () => signalRConnection.off('SessionEvent', handler)
  }, [signalRConnection, sessionId, invalidateQueries])

  useEffect(() => {
    if (!sessionId || !signalRConnection) {
      return () => null
    }

    const handleReconnected = async (connectionId) => {
      try {
        console.log(
          'Re-subscribing to session group after reconnect, connectionId:',
          connectionId,
        )
        await signalRConnection.invoke('UnsubscribeFromSession', sessionId)
        await signalRConnection.invoke('SubscribeToSession', sessionId)
      } catch (err) {
        console.error('Failed to re-subscribe after reconnect:', err)
      }
    }

    signalRConnection.onreconnected(handleReconnected)

    // Initial subscribe
    signalRConnection.invoke('UnsubscribeFromSession', sessionId)
    signalRConnection.invoke('SubscribeToSession', sessionId)

    return () => {
      signalRConnection.offreconnected(handleReconnected)
      signalRConnection
        .invoke('UnsubscribeFromSession', sessionId)
        .catch(() => {})
    }
  }, [signalRConnection, sessionId])
}
