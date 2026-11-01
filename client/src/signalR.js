import React, { useEffect, useState, useContext } from 'react'
import * as signalR from '@microsoft/signalr'

import CONFIG from './config'

const SignalRConnectionContext = React.createContext()

export const useSignalRConnection = () => {
  const signalRConnection = useContext(SignalRConnectionContext)

  return signalRConnection
}

export function SignalRConnectionProvider({ children }) {
  const [signalRConnection, setSignalRConnection] = useState(null)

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
        console.log('SignalR Connected.')
      } catch (err) {
        console.log(err)
        setTimeout(start, 5000)
      }
    }

    // onclose fires only after all automatic reconnect attempts have failed.
    // At that point, we retry starting a new connection after 10 seconds.
    connection.onclose(async () => {
      console.warn('SignalR connection closed unexpectedly. Retrying in 10s...')
      setTimeout(start, 10000)
    })

    start()

    return () => connection.current.stop()
  }, [])

  return (
    <SignalRConnectionContext.Provider value={signalRConnection}>
      {children}
    </SignalRConnectionContext.Provider>
  )
}
