export type BridgeCommandType = 'discover' | 'set_target' | 'apply_start' | 'start' | 'stop_restore' | 'play_route' | 'pause_route' | 'joystick'
export type BridgeDevice = {
  id: string
  name: string
  model?: string
  iosVersion?: string
  transport?: string
  connectionStatus: 'connected' | 'disconnected'
  pairingStatus?: string
  simulationStatus: 'stopped' | 'starting' | 'running' | 'stopping' | 'error'
  latitude?: number
  longitude?: number
  locationLabel?: string
  error?: string | null
  lastSeen?: number
}

const tokenKey = 'ghostgps.local-bridge-token.v1'
const bridgeUrl = 'http://127.0.0.1:8765'

export function getBridgeToken() {
  return localStorage.getItem(tokenKey) ?? ''
}

export function saveBridgeToken(value: string) {
  const token = value.trim()
  if (token) localStorage.setItem(tokenKey, token)
  else localStorage.removeItem(tokenKey)
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getBridgeToken()
  if (!token) throw new Error('Enter the pairing code shown in the Windows bridge window.')
  let response: Response
  try {
    response = await fetch(`${bridgeUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', 'X-Bridge-Token': token, ...init.headers },
      signal: AbortSignal.timeout(init.method === 'POST' ? 120_000 : 12_000),
      ...({ targetAddressSpace: 'loopback' } as RequestInit),
    })
  } catch {
    throw new Error('Cannot reach the local bridge. Start GhostGPSBridge.exe on this PC and allow its local connection in your browser.')
  }
  const body = await response.json().catch(() => ({})) as { error?: string }
  if (!response.ok) throw new Error(body.error || (response.status === 401 ? 'Pairing code is incorrect.' : `Local bridge returned ${response.status}.`))
  return body as T
}

export function fetchBridgeState() {
  return request<{ online: boolean; devices: BridgeDevice[] }>('/api/state')
}

export async function sendBridgeCommand(type: BridgeCommandType, deviceId?: string, payload: Record<string, unknown> = {}) {
  return request<{ state: string; message: string }>('/api/command', {
    method: 'POST',
    body: JSON.stringify({ type, deviceId, payload }),
  })
}
