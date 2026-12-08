import { useEffect, useRef, useState, type FormEvent } from 'react'
import L, { type Map as LeafletMap, type CircleMarker } from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Props = { latitude: number; longitude: number; onSelect: (latitude: number, longitude: number, label?: string) => void }
type SearchResult = { lat: string; lon: string; display_name: string }

export default function LocationPicker({ latitude, longitude, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<LeafletMap | null>(null)
  const pin = useRef<CircleMarker | null>(null)
  const lastSearchAt = useRef(0)
  const requestActive = useRef(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('Click the map to choose a test location.')

  useEffect(() => {
    if (!container.current || map.current) return
    const instance = L.map(container.current, { zoomControl: true }).setView([latitude, longitude], 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(instance)
    pin.current = L.circleMarker([latitude, longitude], { radius: 8, color: '#063d34', weight: 3, fillColor: '#4ce0b6', fillOpacity: 1 }).addTo(instance)
    instance.on('click', event => onSelect(Number(event.latlng.lat.toFixed(6)), Number(event.latlng.lng.toFixed(6)), 'Map selection'))
    map.current = instance
    return () => { instance.remove(); map.current = null; pin.current = null }
  }, [])

  useEffect(() => {
    if (!map.current || !pin.current || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return
    pin.current.setLatLng([latitude, longitude])
  }, [latitude, longitude])

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!query.trim() || requestActive.current) return
    requestActive.current = true
    setSearching(true); setMessage('Searching OpenStreetMap…'); setResults([])
    try {
      const waitMs = Math.max(0, 1000 - (Date.now() - lastSearchAt.current))
      if (waitMs) await new Promise(resolve => window.setTimeout(resolve, waitMs))
      lastSearchAt.current = Date.now()
      const url = new URL('https://nominatim.openstreetmap.org/search')
      url.search = new URLSearchParams({ q: query.trim(), format: 'jsonv2', limit: '5' }).toString()
      const response = await fetch(url, { headers: { 'Accept-Language': navigator.language } })
      if (!response.ok) throw new Error(`Search service returned ${response.status}.`)
      const matches = await response.json() as SearchResult[]
      setResults(matches)
      setMessage(matches.length ? 'Choose a result or click a point on the map.' : 'No matching places. Try another search.')
    } catch (error) {
      setMessage(error instanceof Error ? `${error.message} You can still choose a point on the map.` : 'Search is unavailable. You can still choose a point on the map.')
    } finally { requestActive.current = false; setSearching(false) }
  }

  function choose(result: SearchResult) {
    const lat = Number(result.lat), lon = Number(result.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return
    onSelect(lat, lon, result.display_name.split(',').slice(0, 2).join(',').trim())
    map.current?.setView([lat, lon], 13)
    setResults([]); setMessage('Location selected. Apply it to a connected iPhone to send the target.')
  }

  return <div className="location-picker">
    <div className="picker-toolbar"><form onSubmit={event => void search(event)}><label className="sr-only" htmlFor="location-search">Search for a place</label><input id="location-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a city or address" /><button className="subtle-button" type="submit" disabled={searching || !query.trim()}>{searching ? 'Searching…' : 'Search'}</button></form><span>{message}</span></div>
    {results.length > 0 && <ul className="search-results">{results.map((result, index) => <li key={`${result.lat}:${result.lon}:${index}`}><button type="button" onClick={() => choose(result)}>{result.display_name}</button></li>)}</ul>}
    <div className="location-map" ref={container} role="application" aria-label="OpenStreetMap location picker" />
    <div className="map-attribution-note">Map data © OpenStreetMap contributors · Search provided by Nominatim</div>
  </div>
}
