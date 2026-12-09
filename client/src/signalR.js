import React, { useEffect, useState, useContext } from 'react'
import * as signalR from '@microsoft/signalr'

import CONFIG from './config'

const SignalRConnectionContext = React.createContext()

export const useSignalRConnection = () => {
  const value = useContext(SignalRConnectionContext)

  return value
}

export function SignalRConnectionProvider({ children }) {
  const [signalRConnection, setSignalRConnection] = useState(null)
  const [connectionState, setConnectionState] = useState('connecting') // 'connecting' | 'connected' | 'reconnecting' | 'disconnected'

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${CONFIG.apiUrl}/sessionHub`)
      .configureLogging(signalR.LogLevel.Information)
      .withAutomaticReconnect()
      .build()

    async function start() {
      try {
        await connection.start()
        setSignalRConnection(connection)
        setConnectionState('connected')
        console.log('SignalR Connected.')
      } catch (err) {
        console.log(err)
        setConnectionState('disconnected')
        setTimeout(start, 5000)
      }
    }

    // onreconnecting fires when SignalR starts attempting to reconnect.
    connection.onreconnecting((error) => {
      console.warn('SignalR reconnecting:', error)
      setConnectionState('reconnecting')
    })

    // onreconnected fires when the connection is successfully re-established.
    // It passes the new connection ID assigned by the server.
    connection.onreconnected((connectionId) => {
      console.log('SignalR reconnected, connectionId:', connectionId)
      setConnectionState('connected')
    })

    // onclose fires only after all automatic reconnect attempts have failed.
    // At that point, we retry starting a new connection after 10 seconds.
    connection.onclose(async () => {
      console.warn('SignalR connection closed unexpectedly. Retrying in 10s...')
      setTimeout(start, 10000)
    })

    start()

    return () => {
      if (connection.state !== signalR.HubConnectionState.Disconnected) {
        connection.stop().catch(() => {
          // stop() can throw if the connection is already closing
        })
      }
    }
  }, [])

  return (
    <SignalRConnectionContext.Provider
      value={{ connection: signalRConnection, state: connectionState }}
    >
      {children}
    </SignalRConnectionContext.Provider>
  )
}
