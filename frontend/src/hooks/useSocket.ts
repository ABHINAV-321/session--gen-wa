import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { SessionData, SessionStatus, UserInfo, SocketEvents } from '@/types'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin

export function useSocket() {
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [sessionData, setSessionData] = useState<SessionData>({
    sessionId: '',
    sessionKey: null,
    userInfo: null,
    status: 'idle',
    connected: false
  })
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [pairingCode, setPairingCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setIsConnected(true)
      setError(null)
    })

    socket.on('disconnect', () => {
      setIsConnected(false)
    })

    socket.on('sessionCreated', (data: SocketEvents['sessionCreated']) => {
      setSessionData(prev => ({
        ...prev,
        sessionId: data.sessionId,
        status: 'connecting'
      }))
    })

    socket.on('qr', (data: SocketEvents['qr']) => {
      setQrCode(data.qr)
      setSessionData(prev => ({ ...prev, status: 'qr_ready' }))
    })

    socket.on('pairingCode', (data: SocketEvents['pairingCode']) => {
      setPairingCode(data.code)
      setSessionData(prev => ({ ...prev, status: 'pairing_code_ready' }))
    })

    socket.on('connected', (data: SocketEvents['connected']) => {
      setSessionData(prev => ({
        ...prev,
        userInfo: data.userInfo,
        sessionKey: data.sessionKey,
        status: 'connected',
        connected: true
      }))
      setQrCode(null)
      setPairingCode(null)
    })

    socket.on('disconnected', (data: SocketEvents['disconnected']) => {
      setSessionData(prev => ({
        ...prev,
        status: data.willReconnect ? 'reconnecting' : 'logged_out',
        connected: false
      }))
    })

    socket.on('status', (data: SocketEvents['status']) => {
      setSessionData(prev => ({
        ...prev,
        status: data.status,
        connected: data.connected ?? prev.connected,
        userInfo: data.userInfo ?? prev.userInfo,
        sessionKey: data.sessionKey ?? prev.sessionKey
      }))
    })

    socket.on('error', (data: SocketEvents['error']) => {
      setError(data.message)
      setSessionData(prev => ({ ...prev, status: 'error' }))
    })

    socket.on('sessionDisconnected', () => {
      setSessionData({
        sessionId: '',
        sessionKey: null,
        userInfo: null,
        status: 'idle',
        connected: false
      })
      setQrCode(null)
      setPairingCode(null)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const initSession = useCallback((phoneNumber: string | null, method: 'qr' | 'pairing') => {
    socketRef.current?.emit('initSession', { phoneNumber, method })
    setError(null)
  }, [])

  const disconnectSession = useCallback(() => {
    if (sessionData.sessionId) {
      socketRef.current?.emit('disconnectSession', { sessionId: sessionData.sessionId })
    }
  }, [sessionData.sessionId])

  const resetSession = useCallback(() => {
    disconnectSession()
    setSessionData({
      sessionId: '',
      sessionKey: null,
      userInfo: null,
      status: 'idle',
      connected: false
    })
    setQrCode(null)
    setPairingCode(null)
    setError(null)
  }, [disconnectSession])

  return {
    isConnected,
    sessionData,
    qrCode,
    pairingCode,
    error,
    initSession,
    disconnectSession,
    resetSession
  }
}
