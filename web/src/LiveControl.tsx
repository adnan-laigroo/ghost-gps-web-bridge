import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
const LocationPicker = lazy(() => import('./LocationPicker'))
import { fetchBridgeState, getBridgeToken, saveBridgeToken, sendBridgeCommand, type BridgeCommandType, type BridgeDevice } from './bridgeRelay'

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
  const [bridgeOnline, setBridgeOnline] = useState(false)
  const [devices, setDevices] = useState<BridgeDevice[]>([])
  const [lat, setLat] = useState('51.5072')
  const [lon, setLon] = useState('-0.1276')
  const [label, setLabel] = useState('London')
  const [routeText, setRouteText] = useState('51.5072,-0.1276\n51.5080,-0.1200')
  const [routeDuration, setRouteDuration] = useState('30')
  const [favorites, setFavorites] = useState<Favorite[]>(() => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(favoriteStorageKey) ?? '[]')
      return Array.isArray(value) ? value.filter((item): item is Favorite => item && typeof item.label === 'string' && Number.isFinite(item.latitude) && Number.isFinite(item.longitude) && item.latitude >= -90 && item.latitude <= 90 && item.longitude >= -180 && item.longitude <= 180).slice(0, 12) : []
    } catch { return [] }
  })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function refreshDevices() {
    try {
      const state = await fetchBridgeState()
      setBridgeOnline(state.online)
      setDevices(state.devices)
    } catch (error) {
      setBridgeOnline(false)
      throw error
    }
  }

  useEffect(() => {
    if (!token || !connected) { setDevices([]); return }
    let active = true
    let inFlight = false
    const refresh = async () => {
      if (inFlight) return
      inFlight = true
      try {
        const state = await fetchBridgeState()
        if (active) { setBridgeOnline(state.online); setDevices(state.devices) }
      } catch (error) {
        if (active) {
          setBridgeOnline(false)
          if (error instanceof Error && error.message.includes('Pairing code is incorrect')) setMessage(error.message)
        }
      } finally { inFlight = false }
    }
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
      await refreshDevices()
      setConnected(true)
      setMessage('Connected to the bridge on this PC.')
    } catch (error) {
      setConnected(false)
      setMessage(error instanceof Error ? error.message : 'Could not connect to the bridge.')
    } finally { setBusy(false) }
  }

  async function command(type: BridgeCommandType, deviceId?: string, payload: Record<string, unknown> = {}) {
    if (!connected) { setMessage('Connect to the Windows bridge on this PC first.'); return }
    if (['set_target', 'apply_start'].includes(type) && (!Number.isFinite(Number(lat)) || Number(lat) < -90 || Number(lat) > 90 || !Number.isFinite(Number(lon)) || Number(lon) < -180 || Number(lon) > 180)) {
      setMessage('Enter valid latitude and longitude values.'); return
    }
    setBusy(true)
    setMessage(type === 'apply_start' ? 'Applying the target and starting location simulation…' : 'Sending command to this PC…')
    try {
      const target = ['set_target', 'apply_start'].includes(type) ? { latitude: Number(lat), longitude: Number(lon), label } : payload
      const result = await sendBridgeCommand(type, deviceId, target)
      setMessage(`${result.state}: ${result.message}`)
      try { await refreshDevices() }
      catch (error) {
        const detail = error instanceof Error ? error.message : 'Device status could not be refreshed.'
        setMessage(`${result.state}: ${result.message} Status refresh failed: ${detail}`)
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not send command.') }
    finally { setBusy(false) }
  }

  function disconnect() {
    saveBridgeToken('')
    setToken('')
    setTokenInput('')
    setConnected(false)
    setBridgeOnline(false)
    setDevices([])
    setMessage('Disconnected from this PC.')
  }

  const connectedDevices = devices.filter(device => device.connectionStatus === 'connected')

  return <section className="dashboard-grid" aria-label="Location control dashboard">
    <aside className="panel device-fleet" aria-labelledby="device-fleet-title">
      <div className="fleet-heading"><div><div className="panel-kicker">LOCAL CONTROL</div><h2 id="device-fleet-title">Device fleet <span>({devices.length})</span></h2><p>Controls only phones connected to this PC.</p></div>
        {connected && <button className="subtle-button" disabled={busy || !bridgeOnline} onClick={() => void command('discover')}>Discover</button>}
      </div>
      {!connected ? <form className="pair-form" onSubmit={pairBridge}>
        <b>Connect this PC</b>
        <p>Run <code>GhostGPSBridge.exe</code> on this PC, then paste its pairing code below.</p>
        <label>One-time pairing code<input autoComplete="off" spellCheck={false} required value={tokenInput} onChange={event => setTokenInput(event.target.value)} placeholder="Paste code from bridge window" /></label>
        <button className="primary-button" disabled={busy}>{busy ? 'Connecting…' : 'Connect bridge'}</button>
        <small>Allow local network access in Chrome or Edge if prompted. Keep the bridge window open.</small>
      </form> : <>
        <div className="bridge-summary"><span className={`status-dot ${bridgeOnline ? 'online' : 'off'}`}/><b>{bridgeOnline ? 'Bridge online' : 'Bridge offline'}</b>{!bridgeOnline && <button className="text-button" type="button" disabled={busy} onClick={() => void refreshDevices().then(() => setMessage('Bridge reconnected.')).catch(error => setMessage(error instanceof Error ? error.message : 'Bridge is still offline.'))}>Reconnect</button>}<button className="text-button" type="button" onClick={disconnect}>Disconnect</button></div>
        {devices.length === 0 && <div className="empty-fleet"><b>{bridgeOnline ? 'No iPhones found' : 'Waiting for the local bridge'}</b><p>{bridgeOnline ? 'Connect and trust your iPhone by USB, then select Discover.' : 'Start GhostGPSBridge.exe on this PC, then reconnect.'}</p></div>}
        {devices.map(device => <article className="fleet-device" key={device.id}>
          <div className="fleet-device-head"><span className="device-icon">▯</span><div><b>{device.name || 'iPhone'}</b><small>{device.model} · iOS {device.iosVersion || '—'} · {device.transport || '—'}</small></div></div>
          <div className="device-details"><div><small>CONNECTION</small><b>{device.connectionStatus} · {device.pairingStatus || 'unknown'}</b></div><div><small>LOCATION STATUS</small><b className={`simulation-${device.simulationStatus}`}>{device.simulationStatus}</b></div></div>
          {device.error && <p className="device-error">{device.error}</p>}
          <div className="fleet-actions">
            <button className="primary-button" disabled={busy || !bridgeOnline || device.connectionStatus !== 'connected'} onClick={() => void command('apply_start', device.id)}>Apply &amp; start</button>
            <button className="stop-button" disabled={busy || !bridgeOnline || device.simulationStatus === 'stopped'} onClick={() => void command('stop_restore', device.id)}>Stop &amp; restore</button>
          </div>
        </article>)}
        {connectedDevices.length > 0 && <div className="motion-panel">
          <div className="motion-title"><b>Route playback</b><small>2–50 latitude,longitude points</small></div>
          <textarea aria-label="Route waypoints" value={routeText} onChange={event => setRouteText(event.target.value)} rows={3} />
          <label className="duration-label">Duration (seconds)<input type="number" min="1" max="3600" value={routeDuration} onChange={event => setRouteDuration(event.target.value)} /></label>
          {connectedDevices.map(device => <div className="motion-actions" key={device.id}><b>{device.name}</b><button className="primary-button" disabled={busy || !bridgeOnline} onClick={() => {
            const waypoints = routeText.trim().split(/\n+/).map(row => row.split(',').map(Number))
            if (waypoints.length < 2 || waypoints.length > 50 || waypoints.some(point => point.length !== 2 || !point.every(Number.isFinite) || point[0] < -90 || point[0] > 90 || point[1] < -180 || point[1] > 180)) { setMessage('Enter 2–50 valid latitude,longitude pairs.'); return }
            void command('play_route', device.id, { waypoints: waypoints.map(([latitude, longitude]) => ({ latitude, longitude })), durationSeconds: Number(routeDuration) })
          }}>Play</button><button className="subtle-button" disabled={busy || !bridgeOnline} onClick={() => void command('pause_route', device.id)}>Pause</button></div>)}
          <div className="joystick-panel"><b>Step control · 10 m</b>{connectedDevices.map(device => <div className="joystick-controls" key={device.id}><small>{device.name}</small><button disabled={busy || !bridgeOnline} aria-label="Move north" onClick={() => void command('joystick', device.id, { direction: 'north', stepMeters: 10 })}>↑</button><button disabled={busy || !bridgeOnline} aria-label="Move west" onClick={() => void command('joystick', device.id, { direction: 'west', stepMeters: 10 })}>←</button><button disabled={busy || !bridgeOnline} aria-label="Move east" onClick={() => void command('joystick', device.id, { direction: 'east', stepMeters: 10 })}>→</button><button disabled={busy || !bridgeOnline} aria-label="Move south" onClick={() => void command('joystick', device.id, { direction: 'south', stepMeters: 10 })}>↓</button></div>)}</div>
        </div>}
      </>}
    </aside>

    <div className="panel control-workspace">
      <div className="workspace-heading"><div><div className="panel-kicker">LOCATION WORKSPACE</div><h2>Choose a test location</h2><p>Pick a point, then use <b>Apply &amp; start</b> on a connected iPhone.</p></div><span className="workspace-device-count">{connectedDevices.length} connected</span></div>
      <div className="live-target"><label>Latitude<input inputMode="decimal" value={lat} onChange={event => setLat(event.target.value)} /></label><label>Longitude<input inputMode="decimal" value={lon} onChange={event => setLon(event.target.value)} /></label><label>Location label<input value={label} onChange={event => setLabel(event.target.value)} /></label></div>
      <Suspense fallback={<div className="location-map map-loading" role="status">Loading map…</div>}><LocationPicker latitude={Number.isFinite(Number(lat)) && Number(lat) >= -90 && Number(lat) <= 90 ? Number(lat) : 0} longitude={Number.isFinite(Number(lon)) && Number(lon) >= -180 && Number(lon) <= 180 ? Number(lon) : 0} onSelect={(latitude, longitude, name) => { setLat(latitude.toFixed(6)); setLon(longitude.toFixed(6)); if (name) setLabel(name) }} /></Suspense>
      <div className="location-presets"><span>QUICK LOCATIONS</span>{commonLocations.map(place => <button key={place.label} type="button" className="preset-chip" onClick={() => { setLat(place.latitude.toFixed(6)); setLon(place.longitude.toFixed(6)); setLabel(place.label) }}>{place.label}</button>)}<button type="button" className="preset-chip save-favorite" disabled={favorites.some(item => item.latitude === Number(lat) && item.longitude === Number(lon)) || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))} onClick={() => setFavorites(current => [...current, { label: label.trim() || `${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`, latitude: Number(lat), longitude: Number(lon) }].slice(-12))}>Save current</button>{favorites.map((place, index) => <span className="favorite-item" key={`${place.label}-${index}`}><button type="button" className="preset-chip" title={`${place.latitude}, ${place.longitude}`} onClick={() => { setLat(place.latitude.toFixed(6)); setLon(place.longitude.toFixed(6)); setLabel(place.label) }}>{place.label}</button><button type="button" className="remove-favorite" aria-label={`Remove ${place.label}`} onClick={() => setFavorites(current => current.filter((_, itemIndex) => itemIndex !== index))}>×</button></span>)}</div>
      {!connected && <div className="workspace-connect-note">Connect the Windows bridge in the device panel to send this location to an iPhone.</div>}
      {message && <p className="live-message" role="status">{message}</p>}
      <p className="live-safety">Uses Apple's developer location simulation. App behavior varies; this is not a permanent system-wide GPS override.</p>
    </div>
  </section>
}
