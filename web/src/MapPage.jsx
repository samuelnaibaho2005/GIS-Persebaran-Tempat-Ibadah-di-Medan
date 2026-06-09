import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './index.css'
import axios from 'axios'

const API = 'http://localhost:3002/api'

// Fix icon Leaflet bawaan
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Warna per agama
const AGAMA_COLOR = {
  Islam:    '#16a34a',
  Kristen:  '#2563eb',
  Katolik:  '#7c3aed',
  Buddha:   '#d97706',
  Hindu:    '#dc2626',
  Konghucu: '#db2777',
}

// Ikon marker berbentuk pin per agama
function makeIcon(agama, isActive = false) {
  const c = AGAMA_COLOR[agama] || '#64748b'
  const size = isActive ? 34 : 28
  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px; height:${size}px;
      border-radius:50% 50% 50% 0;
      background:${c};
      border:2px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,${isActive ? '0.5' : '0.3'});
      transform:rotate(-45deg);
      transition: all .2s;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size]
  })
}

const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:18px; height:18px; border-radius:50%;
    background:#2563eb; border:3px solid #fff;
    box-shadow:0 0 0 4px rgba(37,99,235,0.25)">
  </div>`,
  iconSize: [18, 18], iconAnchor: [9, 9]
})

// Komponen untuk fly to koordinat
function FlyTo({ coords }) {
  const map = useMap()
  useEffect(() => {
    if (coords) map.flyTo(coords, 15, { duration: 1.2 })
  }, [coords])
  return null
}

// Hitung jarak (km) dengan formula Haversine
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2))
}

// Format fasilitas
function fasilitasList(p) {
  const f = []
  if (p.fasilitas_wudhu)   f.push('Tempat Wudhu')
  if (p.fasilitas_parkir)  f.push('Parkir')
  if (p.fasilitas_toilet)  f.push('Toilet')
  if (p.aksesibilitas)     f.push('Ramah Disabilitas')
  return f
}

export default function App() {
  const [places, setPlaces]     = useState([])
  const [stats, setStats]       = useState(null)
  const [filters, setFilters]   = useState({ jenis_agama: '', kecamatan: '', kondisi: '' })
  const [radius, setRadius]     = useState(3)
  const [userPos, setUserPos]   = useState(null)
  const [flyTo, setFlyTo]       = useState(null)
  const [activeId, setActiveId] = useState(null)
  const [gpsLoad, setGpsLoad]   = useState(false)

  const setF = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  // Ambil data tempat ibadah saat filter berubah
  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    axios.get(`${API}/places`, { params })
      .then(r => setPlaces(r.data.data))
      .catch(console.error)
  }, [filters])

  // Ambil statistik sekali saat load
  useEffect(() => {
    axios.get(`${API}/places/stats`)
      .then(r => setStats(r.data.data))
      .catch(console.error)
  }, [])

  // Hitung jarak ke semua tempat jika user sudah set posisi
  const displayed = places
    .map(p => ({
      ...p,
      jarak: userPos ? haversine(userPos[0], userPos[1], p.lat, p.lng) : null
    }))
    .filter(p => userPos ? p.jarak <= radius : true)
    .sort((a, b) => a.jarak !== null ? a.jarak - b.jarak : 0)

  const getMyLocation = () => {
    setGpsLoad(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        const c = [pos.coords.latitude, pos.coords.longitude]
        setUserPos(c)
        setFlyTo(c)
        setGpsLoad(false)
      },
      () => {
        alert('Tidak bisa mengambil lokasi. Aktifkan GPS / izin lokasi browser.')
        setGpsLoad(false)
      }
    )
  }

  const resetLokasi = () => {
    setUserPos(null)
    setFlyTo([3.5952, 98.6722])
  }

  const clickPlace = (p) => {
    setActiveId(p.id)
    setFlyTo([p.lat, p.lng])
  }

  // Hitung max untuk bar chart
  const maxAgama = stats ? Math.max(...stats.by_agama.map(a => parseInt(a.total))) : 1

  return (
    <div className="app">
      {/* ── Topbar ── */}
      <div className="topbar">
        <Link to="/" className="btn-back">
          <ArrowLeft size={14} /> Kembali
        </Link>
        <span className="topbar-title">🕌 GIS Tempat Ibadah — Kota Medan</span>
        <div className="topbar-legend">
          {Object.entries(AGAMA_COLOR).map(([agama, warna]) => (
            <span className="leg-item" key={agama}>
              <span className="leg-dot" style={{ background: warna }}></span>
              {agama}
            </span>
          ))}
        </div>
      </div>

      <div className="body">
        {/* ── Sidebar ── */}
        <div className="sidebar">
          <div className="sidebar-scroll">

            {/* Statistik */}
            {stats && (
              <>
                <div className="sec-label">Statistik</div>
                <div className="stat-grid">
                  <div className="stat-card total">
                    <div className="stat-num">{stats.total}</div>
                    <div className="stat-label">Total Tempat Ibadah</div>
                  </div>
                  {stats.by_agama.map(a => (
                    <div className="stat-card" key={a.jenis_agama}>
                      <div className="stat-num" style={{ color: AGAMA_COLOR[a.jenis_agama] }}>
                        {a.total}
                      </div>
                      <div className="stat-label">{a.jenis_agama}</div>
                    </div>
                  ))}
                </div>

                {/* Bar chart sebaran agama */}
                <div className="agama-bars">
                  {stats.by_agama.map(a => (
                    <div className="agama-row" key={a.jenis_agama}>
                      <span className="agama-name">{a.jenis_agama}</span>
                      <div className="agama-track">
                        <div className="agama-fill" style={{
                          width: `${(parseInt(a.total) / maxAgama) * 100}%`,
                          background: AGAMA_COLOR[a.jenis_agama]
                        }}></div>
                      </div>
                      <span className="agama-count">{a.total}</span>
                    </div>
                  ))}
                </div>
                <div className="divider" />
              </>
            )}

            {/* Lokasi user */}
            <div className="sec-label">Lokasi Anda</div>
            <button className="btn-lokasi" onClick={getMyLocation} disabled={gpsLoad}>
              {gpsLoad ? '⏳ Mengambil lokasi...' : '📍 Tandai Lokasi Saya'}
            </button>
            {userPos && (
              <>
                <div className="radius-row">
                  <span className="sec-label" style={{ margin: 0 }}>Radius pencarian</span>
                  <span className="radius-val">{radius} km</span>
                </div>
                <input type="range" min="0.5" max="15" step="0.5"
                  value={radius} onChange={e => setRadius(+e.target.value)} />
                <button className="btn-reset" onClick={resetLokasi}>
                  Hapus titik lokasi saya
                </button>
              </>
            )}

            <div className="divider" />

            {/* Filter */}
            <div className="sec-label">Filter</div>
            <select value={filters.jenis_agama} onChange={e => setF('jenis_agama', e.target.value)}>
              <option value="">Semua Agama</option>
              {Object.keys(AGAMA_COLOR).map(a => <option key={a}>{a}</option>)}
            </select>
            <select value={filters.kecamatan} onChange={e => setF('kecamatan', e.target.value)}>
              <option value="">Semua Kecamatan</option>
              {['Medan Baru', 'Medan Kota', 'Medan Petisah', 'Medan Maimun',
                'Medan Timur', 'Medan Barat', 'Medan Sunggal', 'Medan Polonia']
                .map(k => <option key={k}>{k}</option>)}
            </select>
            <select value={filters.kondisi} onChange={e => setF('kondisi', e.target.value)}>
              <option value="">Semua Kondisi</option>
              <option>Baik</option>
              <option>Sedang</option>
              <option>Perlu Perbaikan</option>
            </select>

            <div className="divider" />

            {/* Daftar hasil */}
            <div className="results-count">
              {userPos
                ? `${displayed.length} tempat ibadah dalam radius ${radius} km`
                : `${displayed.length} tempat ibadah ditemukan`}
            </div>

            {displayed.length === 0 && (
              <div className="empty">Tidak ada tempat ibadah ditemukan</div>
            )}

            {displayed.map(p => (
              <div
                key={p.id}
                className={`place-card ${activeId === p.id ? 'active' : ''}`}
                onClick={() => clickPlace(p)}
              >
                <div className="pc-top">
                  <span className="pc-name">{p.nama}</span>
                  <span className={`badge badge-${p.jenis_agama}`}>{p.jenis_agama}</span>
                </div>
                <div className="pc-meta">
                  {p.jenis_tempat && <span>{p.jenis_tempat} · </span>}
                  {p.kecamatan || 'Medan'}
                  {p.kondisi && <span> · {p.kondisi}</span>}
                </div>
                {p.jarak !== null && (
                  <div className="pc-dist">{p.jarak} km dari lokasi Anda</div>
                )}
              </div>
            ))}

          </div>
        </div>

        {/* ── Peta ── */}
        <div className="map-wrap">
          <MapContainer
            center={[3.5952, 98.6722]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://osm.org">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {flyTo && <FlyTo coords={flyTo} />}

            {/* Marker lokasi user + lingkaran radius */}
            {userPos && (
              <>
                <Marker position={userPos} icon={userIcon}>
                  <Popup><strong>Lokasi Anda</strong></Popup>
                </Marker>
                <Circle
                  center={userPos}
                  radius={radius * 1000}
                  pathOptions={{
                    color: '#2563eb', fillColor: '#2563eb',
                    fillOpacity: 0.06, weight: 1.5, dashArray: '6 4'
                  }}
                />
              </>
            )}

            {/* Marker semua tempat ibadah */}
            {displayed.map(p => (
              <Marker
                key={p.id}
                position={[p.lat, p.lng]}
                icon={makeIcon(p.jenis_agama, activeId === p.id)}
                eventHandlers={{ click: () => setActiveId(p.id) }}
              >
                <Popup>
                  <div className="popup">
                    <h3>{p.nama}</h3>
                    <table>
                      <tbody>
                        <tr>
                          <td>Agama</td>
                          <td><span className={`badge badge-${p.jenis_agama}`}>{p.jenis_agama}</span></td>
                        </tr>
                        <tr><td>Jenis</td><td>{p.jenis_tempat || '-'}</td></tr>
                        <tr><td>Kecamatan</td><td>{p.kecamatan || '-'}</td></tr>
                        <tr><td>Kelurahan</td><td>{p.kelurahan || '-'}</td></tr>
                        <tr><td>Alamat</td><td>{p.alamat || '-'}</td></tr>
                        {p.kapasitas && <tr><td>Kapasitas</td><td>{p.kapasitas.toLocaleString('id-ID')} orang</td></tr>}
                        {p.tahun_berdiri && <tr><td>Berdiri</td><td>{p.tahun_berdiri}</td></tr>}
                        <tr><td>Kondisi</td><td>{p.kondisi || '-'}</td></tr>
                        {p.no_telepon && <tr><td>Telepon</td><td>{p.no_telepon}</td></tr>}
                      </tbody>
                    </table>
                    {fasilitasList(p).length > 0 && (
                      <div className="p-fас">
                        <strong>Fasilitas:</strong> {fasilitasList(p).join(', ')}
                      </div>
                    )}
                    {p.jarak !== null && (
                      <div className="p-dist">{p.jarak} km dari lokasi Anda</div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  )
}