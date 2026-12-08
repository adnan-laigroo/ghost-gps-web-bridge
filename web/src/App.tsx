import { useMemo, useState } from 'react'
import LiveControl from './LiveControl'

type Place = { name: string; country: string; lat: string; lon: string; tag: string }
type DemoDevice = { id: string; name: string; model: string; color: string }

const places: Place[] = [
  { name: 'San Francisco', country: 'United States', lat: '37.7749', lon: '-122.4194', tag: 'West coast' },
  { name: 'London', country: 'United Kingdom', lat: '51.5072', lon: '-0.1276', tag: 'Europe' },
  { name: 'Mumbai', country: 'India', lat: '19.0760', lon: '72.8777', tag: 'India' },
  { name: 'Tokyo', country: 'Japan', lat: '35.6762', lon: '139.6503', tag: 'Asia Pacific' },
]

const demoDevices: DemoDevice[] = [
  { id: 'demo-01', name: 'Preview iPhone 01', model: 'iPhone 15 Pro · Demo', color: 'mint' },
  { id: 'demo-02', name: 'Preview iPhone 02', model: 'iPhone 14 · Demo', color: 'blue' },
]

function PinIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 28s9-8.2 9-16a9 9 0 1 0-18 0c0 7.8 9 16 9 16Z" />
      <circle cx="16" cy="12" r="3.2" />
    </svg>
  )
}

function MapIllustration({ place }: { place: string }) {
  return (
    <div className="map-canvas" aria-label={`Stylized preview map centered on ${place}`}>
      <svg className="map-art" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1000" height="500" fill="#dce7dc" />
        <path d="M0 70 146 0h143l-39 76-140 44L0 160ZM540 0h176l48 71-108 63-53-38-81 22-63-47ZM795 0h205v178l-92-30-38-64-87-16ZM0 358l98-27 84 55 69 114H0ZM676 290l125-61 78 38 121-10v243H764l-45-96Z" fill="#c8d9bd" />
        <path d="m49 35 92 54 74-12 75 69 93-14 50 52-62 46 31 52-88 19-40 93-122 4-65-65-93 12M320 0l-8 97 50 54-34 91 62 43-34 111 71 104M594 0l-20 80 52 69-47 71 37 79-24 71 77 62 9 68M888 0l-32 69 38 69-49 67 60 66-34 91 43 65M0 220l115-6 69 43 111-15 47 54 97-18 53 45 110-16 66 40 77-22 93 39 62-9M0 447l123-32 59-84 112 13 56-71 115 3 67-68 92 25 56-72 128 20 60-50 132 6" fill="none" stroke="#f4f4ed" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m49 35 92 54 74-12 75 69 93-14 50 52-62 46 31 52-88 19-40 93-122 4-65-65-93 12M320 0l-8 97 50 54-34 91 62 43-34 111 71 104M594 0l-20 80 52 69-47 71 37 79-24 71 77 62 9 68M888 0l-32 69 38 69-49 67 60 66-34 91 43 65M0 220l115-6 69 43 111-15 47 54 97-18 53 45 110-16 66 40 77-22 93 39 62-9M0 447l123-32 59-84 112 13 56-71 115 3 67-68 92 25 56-72 128 20 60-50 132 6" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 296c117-47 198-26 297 4 94 29 166 26 265-1 120-32 252-27 438 35M106 500c104-61 172-135 211-229C364 177 451 120 578 120c130 0 197 52 260 112" fill="none" stroke="#85b5b1" strokeWidth="5" strokeDasharray="13 10" opacity=".85" />
        <path d="M64 108c61 25 96 9 133-9m255 128 66-43 41 14m153 199 76-41 40 16" fill="none" stroke="#a2c397" strokeWidth="10" strokeLinecap="round" />
        <g fill="#92a98b" fontFamily="DM Sans, sans-serif" fontSize="16" opacity=".85">
          <text x="86" y="189">PRESIDIO PARK</text><text x="376" y="101">NORTH DISTRICT</text><text x="716" y="310">RIVERSIDE</text><text x="181" y="396">GARDEN QUARTER</text><text x="792" y="95">HILL PARK</text>
        </g>
        <g fill="#56666c" fontFamily="DM Sans, sans-serif" fontSize="20" fontWeight="600">
          <text x="387" y="280">CENTRAL</text><text x="740" y="425">EASTSIDE</text><text x="80" y="307">WEST END</text>
        </g>
      </svg>
      <div className="map-topline"><span className="map-layer-dot" /> PREVIEW MAP <span className="map-scale">NOT A LIVE MAP</span></div>
      <div className="map-town town-one">North End</div>
      <div className="map-town town-two">Old Town</div>
      <div className="map-town town-three">Lakeside</div>
      <div className="map-marker"><span className="marker-pulse" /><span className="marker-core"><PinIcon /></span></div>
      <div className="map-location-chip"><span className="chip-dot" />{place}<small>Selected preview target</small></div>
      <div className="map-zoom"><button aria-label="Zoom in" type="button">+</button><button aria-label="Zoom out" type="button">−</button></div>
      <div className="map-credit">Illustrative map · preview only</div>
    </div>
  )
}

function App() {
  const [selectedDevice, setSelectedDevice] = useState(demoDevices[0].id)
  const [latitude, setLatitude] = useState(places[0].lat)
  const [longitude, setLongitude] = useState(places[0].lon)
  const [placeName, setPlaceName] = useState(places[0].name)
  const [appliedTargets, setAppliedTargets] = useState<Record<string, string>>({})
  const [activeSessions, setActiveSessions] = useState<string[]>([])
  const [notice, setNotice] = useState('')

  const isValid = useMemo(() => {
    const lat = Number(latitude)
    const lon = Number(longitude)
    return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
  }, [latitude, longitude])

  const deviceTarget = appliedTargets[selectedDevice] ?? 'No target applied'
  const sessionActive = activeSessions.includes(selectedDevice)

  function choosePlace(place: Place) {
    setLatitude(place.lat)
    setLongitude(place.lon)
    setPlaceName(place.name)
  }

  function applyPreview() {
    if (!isValid) {
      setNotice('Enter a latitude from −90 to 90 and longitude from −180 to 180.')
      return
    }
    const target = placeName.trim() || `${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)}`
    setAppliedTargets((current) => ({ ...current, [selectedDevice]: target }))
    setNotice(`Preview target set to ${target}. No phone was changed.`)
  }

  function toggleSession() {
    if (sessionActive) {
      setActiveSessions((current) => current.filter((id) => id !== selectedDevice))
      setNotice('Demo session stopped. No device was changed.')
    } else {
      setActiveSessions((current) => [...current, selectedDevice])
      setNotice('Demo session started. This page does not control an iPhone.')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Ghost GPS home">
          <span className="brand-mark"><PinIcon /></span>
          <span className="brand-copy"><strong>ghost<span>gps</span></strong><small>DEVICE LAB</small></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#dashboard">Dashboard</a>
          <a href="#bridge">Bridge setup</a>
          <a href="https://github.com/adnan-laigroo/ghost-gps-web-bridge/blob/main/docs/architecture.md">How it works</a>
        </nav>
        <div className="top-actions">
          <span className="demo-pill"><i /> LIVE PILOT + PREVIEW</span>
          <a className="account-button" href="#live-control-title" title="Sign in to the live bridge controls">
            <span className="avatar">A</span><span>Account</span><span className="chevron">⌄</span>
          </a>
        </div>
      </header>

      <main id="top" className="page-content">
        <section className="intro-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> BROWSER CONTROL CENTER <span className="eyebrow-date">· PROTOTYPE</span></div>
            <h1>Device Lab<span className="heading-period">.</span></h1>
            <p className="intro-copy">A browser workspace for authorized iPhone location testing.</p>
          </div>
          <a className="outline-link" href="https://github.com/adnan-laigroo/ghost-gps-web-bridge/blob/main/README.md">
            <span className="link-icon">↗</span> View project notes
          </a>
        </section>

        <LiveControl />

        <section className="preview-notice" aria-label="Demo limitation">
          <span className="notice-icon">i</span>
          <div><strong>Visual preview area below.</strong><span>Its sample devices, map, and demo controls never send commands to an iPhone.</span></div>
          <a href="#bridge">Bridge setup <span>→</span></a>
        </section>

        <section className="metrics-grid" aria-label="Device lab status">
          <article className="metric-card"><div className="metric-heading"><span>DEVICES IN PREVIEW</span><span className="metric-icon mint-icon">▣</span></div><strong>02</strong><small>Sample devices only</small></article>
          <article className="metric-card"><div className="metric-heading"><span>ACTIVE DEMOS</span><span className="metric-icon blue-icon">⌁</span></div><strong>{String(activeSessions.length).padStart(2, '0')}</strong><small>Browser preview sessions</small></article>
          <article className="metric-card"><div className="metric-heading"><span>BRIDGE STATUS</span><span className="metric-icon orange-icon">⌘</span></div><strong className="metric-word"><i className="status-dot off" /> Offline</strong><small>Windows bridge required</small></article>
          <article className="metric-card"><div className="metric-heading"><span>LIVE DEVICES</span><span className="metric-icon pink-icon">!</span></div><strong>00</strong><small>No iPhone connection</small></article>
        </section>

        <section id="dashboard" className="workspace-grid">
          <article className="panel location-panel">
            <div className="panel-header">
              <div><div className="panel-kicker">LOCATION WORKSPACE <span className="tiny-preview">PREVIEW</span></div><p>Set a sample target and see how the control flow will look.</p></div>
              <button className="subtle-button" type="button" onClick={() => choosePlace(places[0])}><span>⌖</span> Reset view</button>
            </div>
            <MapIllustration place={placeName || 'Selected location'} />
            <div className="map-controls">
              <label className="field"><span>LATITUDE</span><input inputMode="decimal" value={latitude} onChange={(event) => setLatitude(event.target.value)} aria-label="Latitude" /></label>
              <label className="field"><span>LONGITUDE</span><input inputMode="decimal" value={longitude} onChange={(event) => setLongitude(event.target.value)} aria-label="Longitude" /></label>
              <label className="field field-place"><span>LOCATION LABEL</span><input value={placeName} onChange={(event) => setPlaceName(event.target.value)} aria-label="Location label" /></label>
              <button className="primary-button apply-button" type="button" onClick={applyPreview} disabled={!isValid}><span>Apply preview</span><b>↗</b></button>
            </div>
            {!isValid && <p className="field-error">Coordinates are outside the valid latitude/longitude range.</p>}
            <div className="preset-row"><span>QUICK PRESETS</span>{places.map((place) => <button key={place.name} className={placeName === place.name ? 'preset-chip selected' : 'preset-chip'} type="button" onClick={() => choosePlace(place)}>{place.name}</button>)}</div>
          </article>

          <aside className="panel fleet-panel">
            <div className="fleet-header">
              <div><div className="panel-kicker">DEVICE FLEET <span className="fleet-count">02</span></div><p>Choose a sample device for the UI preview.</p></div>
              <button className="more-button" type="button" title="More options">···</button>
            </div>
            <div className="fleet-list">
              {demoDevices.map((device) => {
                const active = selectedDevice === device.id
                const running = activeSessions.includes(device.id)
                return (
                  <button key={device.id} type="button" className={`device-card ${active ? 'device-selected' : ''}`} onClick={() => setSelectedDevice(device.id)} aria-pressed={active}>
                    <span className={`device-check ${active ? 'checked' : ''}`}>{active ? '✓' : ''}</span>
                    <span className={`device-glyph ${device.color}`}><span>▯</span></span>
                    <span className="device-main"><strong>{device.name}</strong><small>{device.model}</small><span className="device-meta"><i className="status-dot off" /> DEMO DEVICE · NOT CONNECTED</span></span>
                    <span className={running ? 'device-state state-running' : 'device-state'}><i />{running ? 'PREVIEWING' : 'PREVIEW'}</span>
                    <span className="device-target"><small>PREVIEW TARGET</small><strong>{appliedTargets[device.id] ?? 'Not set'}</strong></span>
                    <span className="device-transport"><small>BRIDGE</small><strong>Required</strong></span>
                  </button>
                )
              })}
            </div>
            <div className="fleet-actions">
              <button className={sessionActive ? 'stop-button' : 'primary-button start-button'} type="button" onClick={toggleSession}>{sessionActive ? 'Stop demo' : 'Start demo'}<span>{sessionActive ? '■' : '▶'}</span></button>
              <button className="focus-button" type="button" onClick={() => setNotice('Focused the selected preview device. No phone connection is active.')}>Focus</button>
            </div>
            <div className="device-selection-note"><span>i</span> Selected: <strong>{demoDevices.find((device) => device.id === selectedDevice)?.name}</strong> · target: {deviceTarget}</div>
          </aside>
        </section>

        <section id="bridge" className="bridge-card">
          <div className="bridge-symbol"><span>⌘</span><i /></div>
          <div className="bridge-copy"><div className="panel-kicker">LOCAL WINDOWS BRIDGE <span className="coming-soon">PILOT BUILD READY</span></div><h2>Keep the device connection on your PC.</h2><p>Download the Windows pilot from the latest successful Build Windows bridge run. Set up Firebase first, then sign in to the same test account in the dashboard and bridge.</p></div>
          <div className="bridge-steps"><div><span>01</span><p>Set up Firebase<br /><small>Free Spark project</small></p></div><div><span>02</span><p>Install bridge<br /><small>Windows x64 build</small></p></div><div><span>03</span><p>Connect iPhone<br /><small>USB or paired Wi-Fi</small></p></div></div>
          <a className="bridge-link" href="https://github.com/adnan-laigroo/ghost-gps-web-bridge/actions/workflows/build-windows-bridge.yml">Download pilot build <span>↗</span></a>
        </section>

        <section className="bottom-row">
          <div className="bottom-copy"><span className="bottom-kicker">BUILT FOR CONTROLLED TESTING</span><p>iOS developer location simulation is for testing. App behavior varies, and a browser preview does not alter system location.</p></div>
          <div className="bottom-links"><a href="https://github.com/adnan-laigroo/ghost-gps-web-bridge/blob/main/docs/security.md">Security model</a><a href="https://github.com/adnan-laigroo/ghost-gps-web-bridge/blob/main/docs/hosting.md">Hosting plan</a><a href="https://github.com/adnan-laigroo/ghost-gps-web-bridge">GitHub ↗</a></div>
        </section>
      </main>

      <footer className="footer"><span>GHOST GPS <i /> DEVICE LAB PREVIEW</span><span>Ads are not enabled in this prototype. Control actions stay uninterrupted.</span><span>© 2026</span></footer>
      {notice && <div className="toast" role="status"><span>✓</span>{notice}<button type="button" aria-label="Dismiss message" onClick={() => setNotice('')}>×</button></div>}
    </div>
  )
}

export default App
