import { onValue, push, ref, remove, set, type Unsubscribe } from '@firebase/database'
import type { User } from '@firebase/auth'
import { firebaseDatabase } from './firebase'

export type BridgeCommandType = 'discover' | 'set_target' | 'start' | 'stop_restore' | 'play_route' | 'pause_route' | 'joystick'
export type BridgeCommand = {
  commandId: string
  type: BridgeCommandType
  deviceId?: string
  createdAt: number
  expiresAt: number
  payload: Record<string, unknown>
}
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

function database() {
  if (!firebaseDatabase) throw new Error('Firebase is not configured. Copy cloud/.env.example to .env and fill in your Firebase web app settings.')
  return firebaseDatabase
}

export function watchBridge(user: User, onState: (value: any) => void, onError: (error: Error) => void): Unsubscribe {
  return onValue(ref(database(), `users/${user.uid}/bridges`), snapshot => onState(snapshot.val() ?? {}), error => onError(error))
}

export async function sendBridgeCommand(user: User, bridgeId: string, type: BridgeCommandType, deviceId?: string, payload: Record<string, unknown> = {}) {
  const commands = ref(database(), `users/${user.uid}/bridges/${bridgeId}/commands`)
  const commandRef = push(commands)
  if (!commandRef.key) throw new Error('Could not allocate a command ID.')
  const createdAt = Date.now()
  const command: BridgeCommand = {
    commandId: commandRef.key,
    type,
    ...(deviceId ? { deviceId } : {}),
    createdAt,
    expiresAt: createdAt + 60_000,
    payload,
  }
  await set(commandRef, command)
  return command.commandId
}

export function watchCommandResult(user: User, bridgeId: string, commandId: string, callback: (result: unknown) => void): Unsubscribe {
  return onValue(ref(database(), `users/${user.uid}/bridges/${bridgeId}/results/${commandId}`), snapshot => callback(snapshot.val()))
}

export async function removeExpiredCommand(user: User, bridgeId: string, commandId: string) {
  await remove(ref(database(), `users/${user.uid}/bridges/${bridgeId}/commands/${commandId}`))
}
