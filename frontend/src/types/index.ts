export interface UserInfo {
  id: string
  name: string
  phone: string
}

export interface SessionData {
  sessionId: string
  sessionKey: string | null
  userInfo: UserInfo | null
  status: SessionStatus
  connected: boolean
}

export type SessionStatus = 
  | 'idle'
  | 'connecting'
  | 'qr_ready'
  | 'pairing_code_ready'
  | 'connected'
  | 'reconnecting'
  | 'logged_out'
  | 'error'
  | 'not_found'

export type ConnectionMethod = 'qr' | 'pairing'

export interface SocketEvents {
  sessionCreated: { sessionId: string; method: ConnectionMethod; message: string }
  qr: { qr: string; raw: string }
  pairingCode: { code: string; phoneNumber: string }
  connected: { userInfo: UserInfo; sessionKey: string }
  disconnected: { reason: string; willReconnect: boolean }
  status: { status: SessionStatus; message?: string; connected?: boolean; userInfo?: UserInfo; sessionKey?: string }
  error: { message: string }
  sessionDisconnected: void
}
