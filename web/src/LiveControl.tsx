import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
const LocationPicker = lazy(() => import('./LocationPicker'))

import { fetchBridgeState, getBridgeToken, saveBridgeToken, sendBridgeCommand, type BridgeDevice, type BridgeCommandType } from './bridgeRelay'

type BridgeState = { id: string; online: boolean; devices: BridgeDevice[] }
type Favorite = { label: string; latitude: number; longitude: number }
const favoriteStorageKey = 'ghostgps.location-favorites.v1'
const commonLocations: Favorite[] = [
  { label: 'London', latitude: 51.5072, longitude: -0.1276 },
  { label: 'New York', latitude: 40.7128, longitude: -74.006 },
  { label: 'Mumbai', latitude: 19.076, longitude: 72.8777 },
  { label: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
]

export default function LiveControl() {
  const [token, setToken] = useState(() => getBridgeToken())
  const [tokenInput, setTokenInput] = useState(() => getBridgeToken())
  const [connected, setConnected] = useState(false)
  const [bridge, setBridge] = useState<BridgeState | null>(null)
  const [lat, setLat] = useState('51.5072')
  const [lon, setLon] = useState('-0.1276')
  const [label, setLabel] = useState('London')
  const [routeText, setRouteText] = useState('51.5072,-0.1276\n51.5080,-0.1200')
  const [routeDuration, setRouteDuration] = useState('30')
  const [favorites, setFavorites] = useState<Favorite[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(favoriteStorageKey) ?? '[]')
      return Array.isArray(value) ? value.filter((item): item is Favorite => item && typeof item.label === 'string' && Number.isFinite(item.latitude) && Number.isFinite(item.longitude) && item.latitude >= -90 && item.latitude <= 90 && item.longitude >= -180 && item.longitude <= 180).slice(0, 12) : []
    }
    catch { return [] }
  })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!token || !connected) { setBridge(null); return }
    let active = true
    const refresh = async () => {
      try {
        const state = await fetchBridgeState()
        if (active) setBridge({ id: 'local', online: state.online, devices: state.devices })
      } catch (error) {
        if (active) {
          setBridge({ id: 'local', online: false, devices: [] })
          if (error instanceof Error && error.message.includes('Pairing code is incorrect')) setMessage(error.message)
        }
      }
    }
    void refresh()
    const timer = window.setInterval(() => void refresh(), 2500)
    return () => { active = false; window.clearInterval(timer) }
  }, [token, connected])

  useEffect(() => {
    try { localStorage.setItem(favoriteStorageKey, JSON.stringify(favorites.slice(0, 12))) }
    catch { /* Favorites remain usable for this session if storage is disabled. */ }
  }, [favorites])

  async function pairBridge(event: FormEvent) {
    event.preventDefault()
    const value = tokenInput.trim()
    if (!value) { setMessage('Enter the pairing code shown in the Windows bridge window.'); return }
    saveBridgeToken(value)
    setToken(value)
    setBusy(true)
    setMessage('Requesting local connection… allow the browser permission if it asks.')
    try {
      const state = await fetchBridgeState()
      setBridge({ id: 'local', online: state.online, devices: state.devices })
      setConnected(true)
      setMessage('Connected to the bridge on this PC.')
    } catch (error) {
      setConnected(false)
      setMessage(error instanceof Error ? error.message : 'Could not connect to the bridge.')
    } finally { setBusy(false) }
  }

  async function command(type: BridgeCommandType, deviceId?: string, payload: Record<string, unknown> = {}) {
    if (!bridge?.online) { setMessage('Start the Windows bridge on this PC and pair it first.'); return }
    if (type === 'set_target' && (!Number.isFinite(Number(lat)) || Number(lat) < -90 || Number(lat) > 90 || !Number.isFinite(Number(lon)) || Number(lon) < -180 || Number(lon) > 180)) { setMessage('Enter valid latitude and longitude values.'); return }
    setBusy(true); setMessage('Sending command…')
    try {
      const result = await sendBridgeCommand(type, deviceId, type === 'set_target' ? { latitude: Number(lat), longitude: Number(lon), label } : payload)
      setMessage(`${result.state}: ${result.message}`)
      const state = await fetchBridgeState()
      setBridge({ id: 'local', online: state.online, devices: state.devices })
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not send command.') }
    finally { setBusy(false) }
  }

  return <section className="panel live-control-panel" aria-labelledby="live-control-title">
    <div className="live-head"><div><div className="panel-kicker">LOCAL BRIDGE CONTROL <span className="coming-soon">THIS PC ONLY</span></div><h2 id="live-control-title">Control connected iPhones</h2><p>The dashboard connects directly to the Windows bridge on this computer. No account or cloud relay is used.</p></div></div>
    {!connected ? <form className="pair-form" onSubmit={pairBridge}><label>One-time pairing code<input autoComplete="off" spellCheck={false} required value={tokenInput} onChange={event => setTokenInput(event.target.value)} placeholder="Copy from the Windows bridge window" /></label><button className="primary-button" disabled={busy}>{busy ? 'Connecting…' : 'Connect this PC'}</button><small>Start GhostGPSBridge.exe on the PC connected to your iPhone, enter the code shown in its window, then allow local network access if your browser asks.</small></form> : <>
        <div className="live-status"><span className={`status-dot ${bridge?.online ? 'online' : 'off'}`} /><b>{bridge?.online ? 'Bridge online on this PC' : 'Bridge not reachable'}</b><span>{bridge?.devices.length ?? 0} devices reported</span><button className="subtle-button" disabled={busy || !bridge?.online} onClick={() => void command('discover')}>Discover iPhones</button><button className="text-button" type="button" onClick={() => { saveBridgeToken(''); setToken(''); setTokenInput(''); setConnected(false); setBridge(null); setMessage('Disconnected from this PC.') }}>Disconnect</button></div>
        {!bridge?.online && <p className="live-error">Keep the Windows bridge running on this computer. If it is running, check that the browser allowed access to the local bridge.</p>}
        <div className="live-target"><label>Latitude<input inputMode="decimal" value={lat} onChange={event => setLat(event.target.value)} /></label><label>Longitude<input inputMode="decimal" value={lon} onChange={event => setLon(event.target.value)} /></label><label>Label<input value={label} onChange={event => setLabel(event.target.value)} /></label></div>
        <Suspense fallback={<div className="location-map map-loading" role="status">Loading map…</div>}><LocationPicker latitude={Number.isFinite(Number(lat)) && Number(lat) >= -90 && Number(lat) <= 90 ? Number(lat) : 0} longitude={Number.isFinite(Number(lon)) && Number(lon) >= -180 && Number(lon) <= 180 ? Number(lon) : 0} onSelect={(latitude, longitude, name) => { setLat(latitude.toFixed(6)); setLon(longitude.toFixed(6)); if (name) setLabel(name) }} /></Suspense>
        <div className="location-presets"><span>QUICK LOCATIONS</span>{commonLocations.map(place => <button key={place.label} type="button" className="preset-chip" onClick={() => { setLat(place.latitude.toFixed(6)); setLon(place.longitude.toFixed(6)); setLabel(place.label) }}>{place.label}</button>)}<button type="button" className="preset-chip save-favorite" disabled={favorites.some(item => item.latitude === Number(lat) && item.longitude === Number(lon)) || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))} onClick={() => setFavorites(current => [...current, { label: label.trim() || `${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`, latitude: Number(lat), longitude: Number(lon) }].slice(-12))}>Save current</button>{favorites.map((place, index) => <span className="favorite-item" key={`${place.label}-${index}`}><button type="button" className="preset-chip" title={`${place.latitude}, ${place.longitude}`} onClick={() => { setLat(place.latitude.toFixed(6)); setLon(place.longitude.toFixed(6)); setLabel(place.label) }}>{place.label}</button><button type="button" className="remove-favorite" aria-label={`Remove ${place.label}`} onClick={() => setFavorites(current => current.filter((_, itemIndex) => itemIndex !== index))}>×</button></span>)}</div>
        {bridge?.devices.map(device => <div className="live-device" key={device.id}><div><b>{device.name || device.id}</b><small>{device.model} · {device.transport} · {device.connectionStatus}</small>{device.error && <small className="live-error">{device.error}</small>}</div><span className="live-device-state">{device.simulationStatus}</span><div className="live-device-actions"><button className="subtle-button" disabled={busy || !bridge.online || device.connectionStatus !== 'connected'} onClick={() => void command('set_target', device.id)}>Apply target</button><button className="primary-button" disabled={busy || !bridge.online || device.connectionStatus !== 'connected'} onClick={() => void command('start', device.id)}>Start</button><button className="stop-button" disabled={busy || !bridge.online || device.connectionStatus !== 'connected'} onClick={() => void command('stop_restore', device.id)}>Stop &amp; restore</button></div></div>)}
        {bridge?.devices.some(device => device.connectionStatus === 'connected') && <div className="live-motion">
          <div><b>Route playback</b><span>Enter one latitude,longitude pair per line (2–50 points).</span></div>
          <textarea aria-label="Route waypoints" value={routeText} onChange={event => setRouteText(event.target.value)} rows={3} />
          <label>Duration in seconds<input type="number" min="1" max="3600" value={routeDuration} onChange={event => setRouteDuration(event.target.value)} /></label>
          <div className="live-device-actions">{bridge.devices.filter(device => device.connectionStatus === 'connected').map(device => <span key={device.id}><b>{device.name}</b> <button className="primary-button" disabled={busy || !bridge.online} onClick={() => {
            const waypoints = routeText.trim().split(/\n+/).map(row => row.split(',').map(Number))
            if (waypoints.length < 2 || waypoints.length > 50 || waypoints.some(point => point.length !== 2 || !point.every(Number.isFinite) || point[0] < -90 || point[0] > 90 || point[1] < -180 || point[1] > 180)) { setMessage('Enter 2–50 valid latitude,longitude pairs.'); return }
            void command('play_route', device.id, { waypoints: waypoints.map(([latitude, longitude]) => ({ latitude, longitude })), durationSeconds: Number(routeDuration) })
          }}>Play route</button> <button className="subtle-button" disabled={busy || !bridge.online} onClick={() => void command('pause_route', device.id)}>Pause</button></span>)}</div>
          <div className="joystick"><b>Step control</b>{bridge.devices.filter(device => device.connectionStatus === 'connected').map(device => <div key={device.id} className="joystick-controls"><small>{device.name}</small><button disabled={busy || !bridge.online} onClick={() => void command('joystick', device.id, { direction: 'north', stepMeters: 10 })}>↑</button><button disabled={busy || !bridge.online} onClick={() => void command('joystick', device.id, { direction: 'west', stepMeters: 10 })}>←</button><button disabled={busy || !bridge.online} onClick={() => void command('joystick', device.id, { direction: 'east', stepMeters: 10 })}>→</button><button disabled={busy || !bridge.online} onClick={() => void command('joystick', device.id, { direction: 'south', stepMeters: 10 })}>↓</button></div>)}</div>
        </div>}
      </>}
    {message && <p className="live-message" role="status">{message}</p>}
    <p className="live-safety">Uses Apple's developer location simulation. App behavior varies; this is not a permanent system-wide GPS override.</p>
  </section>
}
