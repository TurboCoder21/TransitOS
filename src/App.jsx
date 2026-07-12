import React, { useState, useMemo } from 'react'

/* ------------------------------------------------------------------ */
/*  Mock data — seeds the local application state                      */
/* ------------------------------------------------------------------ */
const initialVehicles = [
  { id: 'V-01', registration: 'MH-01-TR-4451', model: 'Tata Ace', type: 'Light Truck', mode: 'Road', capacity: 750, status: 'Available', acquisitionCost: 550000 },
  { id: 'V-02', registration: 'MH-02-TR-9923', model: 'Mahindra Bolero', type: 'Pickup', mode: 'Road', capacity: 1200, status: 'Available', acquisitionCost: 980000 },
  { id: 'V-03', registration: 'MH-04-TR-1188', model: 'Ashok Leyland Dost', type: 'Light Truck', mode: 'Road', capacity: 1500, status: 'On Trip', acquisitionCost: 820000 },
  { id: 'V-04', registration: 'MH-01-TR-7732', model: 'Tata Intra', type: 'Light Truck', mode: 'Road', capacity: 1000, status: 'In Shop', acquisitionCost: 720000 },
  { id: 'V-05', registration: 'MH-01-BUS-3390', model: 'BEST Ashok Leyland', type: 'City Bus', mode: 'Bus', capacity: 6800, status: 'Available', acquisitionCost: 4500000 },
  { id: 'V-06', registration: 'MMRDA-METRO-07', model: 'Metro Line-3 Rake', type: 'Metro Rake', mode: 'Rail', capacity: 28000, status: 'On Trip', acquisitionCost: 62000000 },
  { id: 'V-07', registration: 'CR-LOCAL-2214', model: 'Suburban EMU Rake', type: 'Suburban Rake', mode: 'Rail', capacity: 45000, status: 'Available', acquisitionCost: 48000000 },
  { id: 'V-08', registration: 'VT-AIR-ATR72', model: 'Regional ATR-72', mode: 'Air', type: 'Turboprop', capacity: 7500, status: 'In Shop', acquisitionCost: 190000000 },
]

const initialDrivers = [
  { id: 'D-01', name: 'Ramesh Kumar', license: 'MH-DL-2018-001', category: 'HMV', licenseExpiry: '2027-03-15', contact: '+91 98200 11223', safetyScore: 98, gender: 'M', womenSafetyCertified: true, status: 'Available' },
  { id: 'D-02', name: 'Suresh Singh', license: 'MH-DL-2019-042', category: 'LMV', licenseExpiry: '2026-08-02', contact: '+91 98200 44556', safetyScore: 92, gender: 'M', womenSafetyCertified: false, status: 'Available' },
  { id: 'D-03', name: 'Amit Patel', license: 'MH-DL-2015-112', category: 'HMV', licenseExpiry: '2028-11-20', contact: '+91 98200 77889', safetyScore: 100, gender: 'M', womenSafetyCertified: true, status: 'On Trip' },
  { id: 'D-04', name: 'Vikram Desai', license: 'MH-DL-2021-088', category: 'LMV', licenseExpiry: '2026-05-30', contact: '+91 98200 33221', safetyScore: 85, gender: 'M', womenSafetyCertified: false, status: 'Suspended' },
  { id: 'D-05', name: 'Priya Sharma', license: 'MH-DL-2020-311', category: 'HMV', licenseExpiry: '2027-09-10', contact: '+91 98200 66778', safetyScore: 97, gender: 'F', womenSafetyCertified: true, status: 'Available' },
  { id: 'D-06', name: 'Anjali Nair', license: 'MH-DL-2022-204', category: 'LMV', licenseExpiry: '2026-07-28', contact: '+91 98200 99001', safetyScore: 94, gender: 'F', womenSafetyCertified: true, status: 'Available' },
]

const initialTrips = [
  { id: 'T-1001', source: 'Andheri East', destination: 'Bandra Kurla Complex', vehicleId: 'V-03', driverId: 'D-03', weight: 1400, distance: 24, revenue: 6500, womenSafety: true, status: 'Dispatched', refund: 0 },
  { id: 'T-1000', source: 'Vashi', destination: 'Thane', vehicleId: 'V-01', driverId: 'D-01', weight: 600, distance: 32, revenue: 5200, womenSafety: false, status: 'Completed', refund: 0 },
  { id: 'T-0999', source: 'Panvel', destination: 'Andheri West', vehicleId: 'V-03', driverId: 'D-03', weight: 1300, distance: 41, revenue: 8800, womenSafety: false, status: 'Completed', refund: 0 },
]

const initialMaintenance = [
  { id: 'M-01', vehicleId: 'V-04', reason: 'Oil Change & Filter', cost: 4200, date: '2026-07-10', status: 'Open' },
]

const initialExpenses = [
  { id: 'E-01', vehicleId: 'V-03', type: 'Fuel', liters: 45, cost: 4185, date: '2026-07-11' },
  { id: 'E-02', vehicleId: 'V-01', type: 'Toll', liters: null, cost: 320, date: '2026-07-11' },
  { id: 'E-03', vehicleId: 'V-03', type: 'Fuel', liters: 38, cost: 3534, date: '2026-07-09' },
]

/* ------------------------------------------------------------------ */
/*  TransitOS MaaS kernel — Mumbai stations, fares & settlement        */
/*  Ported from the FastAPI/Streamlit TransitOS project.               */
/* ------------------------------------------------------------------ */
// [Longitude, Latitude]
const MUMBAI_LOCATIONS = {
  'Churchgate': [72.8264, 18.9322], 'Marine Lines': [72.8239, 18.9447], 'Charni Road': [72.8205, 18.9518],
  'Grant Road': [72.8159, 18.9625], 'Mumbai Central': [72.8188, 18.9697], 'Dadar (Western)': [72.8427, 19.0178],
  'Bandra': [72.8362, 19.0596], 'Andheri': [72.8697, 19.1136], 'Borivali': [72.8567, 19.2312], 'Virar': [72.8105, 19.4565],
  'CST': [72.8347, 18.9401], 'Byculla': [72.8326, 18.9746], 'Dadar (Central)': [72.8478, 19.0178], 'Kurla': [72.8809, 19.0649],
  'Ghatkopar': [72.9090, 19.0860], 'Thane': [72.9781, 19.2183], 'Kalyan': [73.1305, 19.2403],
  'Versova (Metro)': [72.8105, 19.1326], 'Marol Naka': [72.8829, 19.1065], 'Chembur (Monorail)': [72.8956, 19.0522],
  'Wadala Depot': [72.8696, 19.0330], 'Vashi': [73.0033, 19.0745], 'Panvel': [73.1107, 18.9894],
  'Gateway of India (Ferry)': [72.8347, 18.9220], 'Alibaug (Jetty)': [72.8710, 18.6430],
}
const STATIONS = Object.keys(MUMBAI_LOCATIONS)
const getCoords = (s) => MUMBAI_LOCATIONS[s] || [72.8427, 19.0178]

const TRANSIT_MODES = ['Local Train (Western)', 'Local Train (Central)', 'Metro Line 1', 'BEST Bus (AC)', 'Monorail', 'Ferry / Water Taxi', 'Uber/Auto']
const COMMUTER_NAMES = ['Aarav Patel', 'Rohan Sharma', 'Ananya Gupta', 'Vikram Singh', 'Priya Desai', 'Rahul Mehta', 'Sneha Iyer', 'Aditya Joshi', 'Riya Sen', 'Kabir Khan']

function haversine([lng1, lat1], [lng2, lat2]) {
  const R = 6371, toRad = (d) => d * Math.PI / 180
  const dlat = toRad(lat2 - lat1), dlon = toRad(lng2 - lng1)
  const a = Math.sin(dlat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dlon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function fareFor(dist, mode) {
  let fare = 10 + dist * 2
  if (mode.includes('AC')) fare *= 1.5
  return fare
}

// TransitOS Settlement Logic — operator revenue split
function settlementSplit(fare, mode) {
  if (mode.includes('Local Train')) return { Railways: fare * 0.95, TransitOS: fare * 0.05 }
  if (mode.includes('Metro')) return { MMRDA: fare * 0.9, TransitOS: fare * 0.1 }
  if (mode.includes('Bus')) return { BEST: fare * 0.9, TransitOS: fare * 0.1 }
  if (mode.includes('Ferry')) return { 'Ferry Co-op': fare * 0.92, TransitOS: fare * 0.08 }
  return { Operator: fare * 0.95, TransitOS: fare * 0.05 }
}
const splitLabel = (split) => Object.entries(split).map(([k, v]) => `${k}: ₹${v.toFixed(1)}`).join(' | ')

// Deterministic 16-hex "blockchain" hash (SHA-256 stand-in, no deps)
function txHash(seed) {
  let h1 = 0x811c9dc5, h2 = 0xc2b2ae35
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193); h2 = Math.imul(h2 ^ c, 0x85ebca6b)
  }
  const hex = (n) => (n >>> 0).toString(16).padStart(8, '0')
  return '0x' + hex(h1) + hex(h2)
}

const initialTickets = [
  (() => { const f = getCoords('Churchgate'), t = getCoords('Andheri'), d = haversine(f, t), fare = fareFor(d, 'Local Train (Western)')
    return { hash: txHash('seed-1'), name: 'Riya Sen', from: 'Churchgate', to: 'Andheri', mode: 'Local Train (Western)', dist: d, fare, split: settlementSplit(fare, 'Local Train (Western)'), ts: Date.now() - 60000 } })(),
  (() => { const f = getCoords('Versova (Metro)'), t = getCoords('Marol Naka'), d = haversine(f, t), fare = fareFor(d, 'Metro Line 1')
    return { hash: txHash('seed-2'), name: 'Aditya Joshi', from: 'Versova (Metro)', to: 'Marol Naka', mode: 'Metro Line 1', dist: d, fare, split: settlementSplit(fare, 'Metro Line 1'), ts: Date.now() - 120000 } })(),
  (() => { const f = getCoords('CST'), t = getCoords('Thane'), d = haversine(f, t), fare = fareFor(d, 'BEST Bus (AC)')
    return { hash: txHash('seed-3'), name: 'Sneha Iyer', from: 'CST', to: 'Thane', mode: 'BEST Bus (AC)', dist: d, fare, split: settlementSplit(fare, 'BEST Bus (AC)'), ts: Date.now() - 200000 } })(),
]

/* ------------------------------------------------------------------ */
/*  Status → color mapping                                             */
/* ------------------------------------------------------------------ */
const STATUS = {
  Available:  { dot: 'bg-emerald-400', text: 'text-emerald-300', ring: 'ring-emerald-400/30', chip: 'bg-emerald-400/10' },
  'On Trip':  { dot: 'bg-sky-400',     text: 'text-sky-300',     ring: 'ring-sky-400/30',     chip: 'bg-sky-400/10' },
  'In Shop':  { dot: 'bg-amber-400',   text: 'text-amber-300',   ring: 'ring-amber-400/30',   chip: 'bg-amber-400/10' },
  Suspended:  { dot: 'bg-rose-400',    text: 'text-rose-300',    ring: 'ring-rose-400/30',    chip: 'bg-rose-400/10' },
  Retired:    { dot: 'bg-rose-400',    text: 'text-rose-300',    ring: 'ring-rose-400/30',    chip: 'bg-rose-400/10' },
  Dispatched: { dot: 'bg-sky-400',     text: 'text-sky-300',     ring: 'ring-sky-400/30',     chip: 'bg-sky-400/10' },
}

/* ------------------------------------------------------------------ */
/*  Auth & Role-Based Access Control                                   */
/* ------------------------------------------------------------------ */
const ROLES = {
  'Fleet Manager':    { email: 'manager@transitops.in',  allow: 'ALL' },
  'Driver':           { email: 'driver@transitops.in',   allow: ['dashboard', 'vehicles', 'drivers', 'trips', 'mesh', 'ticketing'] },
  'Safety Officer':   { email: 'safety@transitops.in',   allow: ['dashboard', 'drivers', 'compliance', 'trips'] },
  'Financial Analyst':{ email: 'finance@transitops.in',  allow: ['dashboard', 'expenses', 'reports', 'settlement'] },
}
const DEMO_PASSWORD = 'transit'

const TODAY = new Date('2026-07-12T00:00:00')
function licenseState(expiry) {
  const days = Math.ceil((new Date(expiry) - TODAY) / 86400000)
  if (days < 0) return { label: 'Expired', days, tone: 'text-rose-300', dot: 'bg-rose-400', chip: 'bg-rose-400/10 ring-rose-400/30' }
  if (days <= 30) return { label: `${days}d left`, days, tone: 'text-amber-300', dot: 'bg-amber-400', chip: 'bg-amber-400/10 ring-amber-400/30' }
  return { label: 'Valid', days, tone: 'text-emerald-300', dot: 'bg-emerald-400', chip: 'bg-emerald-400/10 ring-emerald-400/30' }
}

function Pill({ status }) {
  const s = STATUS[status] || STATUS.Available
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${s.chip} ${s.text} ${s.ring}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot} shadow-[0_0_8px] shadow-current`} />
      {status}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Icons (inline SVG — no dependency)                                 */
/* ------------------------------------------------------------------ */
const Icon = {
  grid: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>,
  truck: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>,
  users: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.5a3 3 0 0 1 0 5.8"/><path d="M18 14.5a5 5 0 0 1 2.5 4.5"/></svg>,
  send: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>,
  gauge: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 13.5 16 9"/><path d="M4 20a8 8 0 1 1 16 0"/></svg>,
  bolt: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>,
  wrench: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a4 4 0 0 0-5.4 5l-6 6 2.4 2.4 6-6a4 4 0 0 0 5-5.4l-2.6 2.6-2-2z"/></svg>,
  fuel: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="3" width="9" height="18" rx="2"/><path d="M13 8h3l2 2v7a2 2 0 0 1-2 2"/><path d="M7 8h3"/></svg>,
  chart: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6" rx="1"/><rect x="12" y="7" width="3" height="10" rx="1"/><rect x="17" y="13" width="3" height="4" rx="1"/></svg>,
  download: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>,
  bus: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16"/><path d="M7 17v2"/><path d="M17 17v2"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/></svg>,
  train: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14"/><path d="m7 20 2-3"/><path d="m17 20-2-3"/><circle cx="9" cy="13" r=".6"/><circle cx="15" cy="13" r=".6"/></svg>,
  plane: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M10.2 3.3a1.4 1.4 0 0 1 2.6 0l1.6 6.1 6 3.4-.7 2-6-1.4-1.4 4 1.7 1.5-.6 1.4-2.9-1-2.9 1-.6-1.4 1.7-1.5-1.4-4-6 1.4-.7-2 6-3.4z"/></svg>,
  shield: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3 5 6v5c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>,
  refund: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 8v4l3 2"/></svg>,
  mesh: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="5" cy="6" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6.7 7.2 10.5 16m8-6.3L13.5 16m-6-9 10 1"/></svg>,
  ticket: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4z"/><path d="M15 6v12"/></svg>,
  chain: (p) => <svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="8" height="6" rx="1.5"/><rect x="13" y="13" width="8" height="6" rx="1.5"/><path d="M7 11v2m10-4v2"/></svg>,
}

function SafetyBadge({ small }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-pink-400/10 font-medium text-pink-300 ring-1 ring-pink-400/30 ${small ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'}`}>
      <Icon.shield className={small ? 'h-3 w-3' : 'h-3.5 w-3.5'} /> Women Safety
    </span>
  )
}

const MODE = {
  Road: { icon: Icon.truck, text: 'text-slate-300', chip: 'bg-white/5' },
  Bus:  { icon: Icon.bus,   text: 'text-amber-200', chip: 'bg-amber-400/10' },
  Rail: { icon: Icon.train, text: 'text-sky-200',   chip: 'bg-sky-400/10' },
  Air:  { icon: Icon.plane, text: 'text-indigo-200', chip: 'bg-indigo-400/10' },
}

function ModeBadge({ mode }) {
  const m = MODE[mode] || MODE.Road
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${m.chip} ${m.text}`}>
      <m.icon className="h-3.5 w-3.5" /> {mode}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */
function Glass({ className = '', children }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)] ${className}`}>
      {children}
    </div>
  )
}

function Kpi({ icon: I, label, value, sub, accent }) {
  return (
    <Glass className="p-5 relative overflow-hidden group">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl opacity-30 ${accent}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-slate-200 ring-1 ring-white/10">
          <I className="h-5 w-5" />
        </div>
      </div>
    </Glass>
  )
}

/* ------------------------------------------------------------------ */
/*  Login — email/password with RBAC role selection                    */
/* ------------------------------------------------------------------ */
function Login({ onLogin }) {
  const roleNames = Object.keys(ROLES)
  const [role, setRole] = useState('Fleet Manager')
  const [email, setEmail] = useState(ROLES['Fleet Manager'].email)
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')

  const pick = (r) => { setRole(r); setEmail(ROLES[r].email); setErr('') }
  const submit = (e) => {
    e.preventDefault()
    if (password !== DEMO_PASSWORD) return setErr('Incorrect password. Demo password: transit')
    onLogin({ role, email })
  }

  const field = 'w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sky-400/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-sky-400/20'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07090e] font-sans text-slate-200 antialiased">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-sky-500/15 blur-[120px]" />
        <div className="absolute bottom-0 -right-24 h-96 w-96 rounded-full bg-indigo-500/15 blur-[120px]" />
        <div className="absolute top-1/2 left-1/3 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-500/25">
              <Icon.bolt className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-white">TransitOps</h1>
              <p className="text-xs text-slate-500">by TransitOS · Smart Transport Operations</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)]">
            <h2 className="text-lg font-semibold text-white">Sign in</h2>
            <p className="mb-5 text-xs text-slate-500">Role-based access · pick a role to preview its workspace</p>

            <div className="mb-5 grid grid-cols-2 gap-2">
              {roleNames.map(r => (
                <button key={r} onClick={() => pick(r)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${role === r ? 'border-sky-400/40 bg-sky-400/10 text-white' : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'}`}>
                  {r}
                  <span className="block text-[10px] font-normal text-slate-500">{ROLES[r].allow === 'ALL' ? 'Full access' : `${ROLES[r].allow.length} modules`}</span>
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Email</label>
                <input className={field} value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Password</label>
                <input type="password" className={field} placeholder="transit" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {err && <p className="text-xs text-rose-300">{err}</p>}
              <button type="submit" className="w-full rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]">
                Sign in as {role}
              </button>
              <button type="button" onClick={() => { setPassword(DEMO_PASSWORD); onLogin({ role, email }) }}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/10">
                Quick demo login (skip password)
              </button>
            </form>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-600">Demo password: <span className="text-slate-400">transit</span> · Only authenticated users can access the platform</p>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */
export default function App() {
  const [vehicles, setVehicles] = useState(initialVehicles)
  const [drivers, setDrivers] = useState(initialDrivers)
  const [trips, setTrips] = useState(initialTrips)
  const [maintenance, setMaintenance] = useState(initialMaintenance)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [view, setView] = useState('dashboard')
  const [dispatchOpen, setDispatchOpen] = useState(false)
  const [maintOpen, setMaintOpen] = useState(false)
  const [expenseOpen, setExpenseOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [tickets, setTickets] = useState(initialTickets)
  const [simOn, setSimOn] = useState(false)
  const [auth, setAuth] = useState(null) // { role, email }
  const [toast, setToast] = useState(null)

  const flash = (msg, tone = 'ok') => {
    setToast({ msg, tone })
    setTimeout(() => setToast(null), 2600)
  }

  /* ---- derived KPIs ---- */
  const kpis = useMemo(() => {
    const active = vehicles.filter(v => v.status === 'On Trip').length
    const available = vehicles.filter(v => v.status === 'Available').length
    const inShop = vehicles.filter(v => v.status === 'In Shop').length
    const onDuty = drivers.filter(d => d.status === 'On Trip').length
    const utilization = vehicles.length ? Math.round((active / vehicles.length) * 100) : 0
    const activeTrips = trips.filter(t => t.status === 'Dispatched').length
    return { active, available, inShop, onDuty, utilization, activeTrips }
  }, [vehicles, drivers, trips])

  /* ---- dispatch ---- */
  const availVehicles = vehicles.filter(v => v.status === 'Available')
  const availDrivers = drivers.filter(d => d.status === 'Available')

  const dispatchTrip = ({ source, destination, vehicleId, driverId, weight, distance, womenSafety }) => {
    setVehicles(vs => vs.map(v => v.id === vehicleId ? { ...v, status: 'On Trip' } : v))
    setDrivers(ds => ds.map(d => d.id === driverId ? { ...d, status: 'On Trip' } : d))
    const num = 1002 + trips.filter(t => t.id.startsWith('T-')).length
    setTrips(ts => [
      { id: `T-${num}`, source, destination, vehicleId, driverId, weight: Number(weight), distance: Number(distance) || 0, revenue: Math.round((Number(distance) || 0) * 210), womenSafety: !!womenSafety, status: 'Dispatched', refund: 0 },
      ...ts,
    ])
    setDispatchOpen(false)
    flash(womenSafety ? 'Trip dispatched with Women Safety protocol active' : 'Trip dispatched — vehicle & driver now On Trip')
  }

  const completeTrip = (trip) => {
    setVehicles(vs => vs.map(v => v.id === trip.vehicleId ? { ...v, status: 'Available' } : v))
    setDrivers(ds => ds.map(d => d.id === trip.driverId ? { ...d, status: 'Available' } : d))
    setTrips(ts => ts.map(t => t.id === trip.id ? { ...t, status: 'Completed' } : t))
    flash('Trip completed — assets released to Available')
  }

  /* ---- cancel a dispatched trip: restore assets + issue refund ---- */
  const REFUND_PCT = { 'Vehicle breakdown': 1, 'Safety concern': 1, 'Route blocked': 0.75, 'Customer request': 0.5, 'Other': 0.5 }
  const cancelTrip = ({ trip, reason }) => {
    const pct = REFUND_PCT[reason] ?? 0.5
    const refund = Math.round((trip.revenue || 0) * pct)
    setVehicles(vs => vs.map(v => v.id === trip.vehicleId ? { ...v, status: 'Available' } : v))
    setDrivers(ds => ds.map(d => d.id === trip.driverId ? { ...d, status: 'Available' } : d))
    setTrips(ts => ts.map(t => t.id === trip.id ? { ...t, status: 'Cancelled', refund, cancelReason: reason } : t))
    setCancelTarget(null)
    flash(`Trip cancelled — ₹${refund.toLocaleString('en-IN')} refund issued (${reason})`)
  }

  /* ---- maintenance: create → vehicle In Shop; close → Available (unless Retired) ---- */
  const createMaintenance = ({ vehicleId, reason, cost }) => {
    const num = String(maintenance.length + 1).padStart(2, '0')
    setMaintenance(ms => [
      { id: `M-${num}`, vehicleId, reason, cost: Number(cost), date: new Date().toISOString().slice(0, 10), status: 'Open' },
      ...ms,
    ])
    setVehicles(vs => vs.map(v => v.id === vehicleId ? { ...v, status: 'In Shop' } : v))
    setMaintOpen(false)
    flash('Maintenance opened — vehicle moved to In Shop')
  }

  const closeMaintenance = (log) => {
    setMaintenance(ms => ms.map(m => m.id === log.id ? { ...m, status: 'Closed' } : m))
    setVehicles(vs => vs.map(v => (v.id === log.vehicleId && v.status !== 'Retired') ? { ...v, status: 'Available' } : v))
    flash('Maintenance closed — vehicle restored to Available')
  }

  /* ---- fuel & other expenses ---- */
  const addExpense = ({ vehicleId, type, liters, cost }) => {
    const num = String(expenses.length + 1).padStart(2, '0')
    setExpenses(es => [
      { id: `E-${num}`, vehicleId, type, liters: type === 'Fuel' ? Number(liters) : null, cost: Number(cost), date: new Date().toISOString().slice(0, 10) },
      ...es,
    ])
    setExpenseOpen(false)
    flash(`${type} expense logged`)
  }

  /* ---- MaaS ticketing: issue a ticket → settlement ledger entry ---- */
  const bookTicket = ({ name, from, to, mode }) => {
    if (from === to) return flash('Origin and destination must differ', 'err')
    const dist = haversine(getCoords(from), getCoords(to))
    const fare = fareFor(dist, mode)
    const split = settlementSplit(fare, mode)
    const t = { hash: txHash(`${name}${Date.now()}${fare}${Math.random()}`), name, from, to, mode, dist, fare, split, ts: Date.now() }
    setTickets(ts => [t, ...ts].slice(0, 500))
    return t
  }

  // Live simulation loop — mirrors the Streamlit traffic generator
  React.useEffect(() => {
    if (!simOn) return
    const iv = setInterval(() => {
      const n = 1 + Math.floor(Math.random() * 3)
      for (let i = 0; i < n; i++) {
        const from = STATIONS[Math.floor(Math.random() * STATIONS.length)]
        let to = STATIONS[Math.floor(Math.random() * STATIONS.length)]
        while (to === from) to = STATIONS[Math.floor(Math.random() * STATIONS.length)]
        bookTicket({ name: COMMUTER_NAMES[Math.floor(Math.random() * COMMUTER_NAMES.length)], from, to, mode: TRANSIT_MODES[Math.floor(Math.random() * TRANSIT_MODES.length)] })
      }
    }, 1200)
    return () => clearInterval(iv)
  }, [simOn])

  if (!auth) return <Login onLogin={(a) => { setAuth(a); setView('dashboard'); flash(`Signed in as ${a.role}`) }} />

  const allow = ROLES[auth.role].allow
  const canSee = (id) => allow === 'ALL' || allow.includes(id)
  const activeView = canSee(view) ? view : 'dashboard'

  const navGroups = [
    { title: 'Fleet Operations', items: [
      { id: 'dashboard', label: 'Dashboard', icon: Icon.grid },
      { id: 'vehicles', label: 'Vehicles', icon: Icon.truck },
      { id: 'drivers', label: 'Drivers', icon: Icon.users },
      { id: 'compliance', label: 'Compliance', icon: Icon.shield },
      { id: 'trips', label: 'Trips', icon: Icon.send },
      { id: 'maintenance', label: 'Maintenance', icon: Icon.wrench },
      { id: 'expenses', label: 'Fuel & Expenses', icon: Icon.fuel },
      { id: 'reports', label: 'Reports', icon: Icon.chart },
    ]},
    { title: 'Mobility Network · MaaS', items: [
      { id: 'mesh', label: 'Mobility Mesh', icon: Icon.mesh },
      { id: 'ticketing', label: 'Ticketing (ABT)', icon: Icon.ticket },
      { id: 'settlement', label: 'Settlement Ledger', icon: Icon.chain },
    ]},
  ]

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-200 font-sans antialiased">
      {/* ambient background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-24 h-96 w-96 rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/10 blur-[120px]" />
      </div>

      <div className="relative flex">
        {/* ---------------- Sidebar ---------------- */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-white/[0.02] px-4 py-6 backdrop-blur-xl md:flex">
          <div className="flex items-center gap-2.5 px-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-500/20">
              <Icon.bolt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white leading-none">TransitOps</p>
              <p className="mt-1 text-[11px] text-slate-500">by TransitOS · MaaS Core</p>
            </div>
          </div>

          <nav className="mt-7 space-y-5 overflow-y-auto pr-1">
            {navGroups.map(g => ({ ...g, items: g.items.filter(n => canSee(n.id)) })).filter(g => g.items.length).map(g => (
              <div key={g.title}>
                <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-600">{g.title}</p>
                <div className="space-y-1">
                  {g.items.map(n => {
                    const active = activeView === n.id
                    return (
                      <button key={n.id} onClick={() => setView(n.id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition
                          ${active ? 'bg-white/10 text-white ring-1 ring-white/10 shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
                        <n.icon className="h-[18px] w-[18px]" />
                        {n.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-auto space-y-2">
            <Glass className="p-3">
              <p className="text-[11px] text-slate-400">Optimistic Offline Validation</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
                <p className="text-xs text-slate-300">Synced · 0 pending txns</p>
              </div>
            </Glass>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{auth.role}</p>
                <p className="truncate text-[10px] text-slate-500">{auth.email}</p>
              </div>
              <button onClick={() => { setAuth(null); setSimOn(false) }}
                className="shrink-0 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 ring-1 ring-white/10 transition hover:bg-rose-400/10">Logout</button>
            </div>
          </div>
        </aside>

        {/* ---------------- Main ---------------- */}
        <main className="min-h-screen flex-1">
          {/* header */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/5 bg-[#07090e]/70 px-6 py-4 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-white capitalize">{activeView}</h1>
                <p className="text-xs text-slate-500">Mumbai Fleet · BEST · Metro · Suburban</p>
              </div>
              <span className="hidden items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-400/30 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
                Offline-First · Synced
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              {activeView === 'maintenance' && (
                <button onClick={() => setMaintOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-400/10">
                  <Icon.wrench className="h-4 w-4" /> Log Maintenance
                </button>
              )}
              {activeView === 'expenses' && (
                <button onClick={() => setExpenseOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-400/10">
                  <Icon.fuel className="h-4 w-4" /> Add Expense
                </button>
              )}
              {canSee('trips') && (
                <button onClick={() => setDispatchOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]">
                  <Icon.send className="h-4 w-4" /> Dispatch Trip
                </button>
              )}
            </div>
          </header>

          <div className="px-6 py-6">
            {activeView === 'dashboard' && <Dashboard kpis={kpis} vehicles={vehicles} trips={trips} drivers={drivers} tickets={tickets} onComplete={completeTrip} onCancel={setCancelTarget} />}
            {activeView === 'vehicles' && <VehicleTable vehicles={vehicles} />}
            {activeView === 'drivers' && <DriverTable drivers={drivers} />}
            {activeView === 'trips' && <TripTable trips={trips} vehicles={vehicles} drivers={drivers} onComplete={completeTrip} onCancel={setCancelTarget} />}
            {activeView === 'maintenance' && <MaintenanceTable maintenance={maintenance} vehicles={vehicles} onClose={closeMaintenance} />}
            {activeView === 'expenses' && <ExpenseView expenses={expenses} maintenance={maintenance} vehicles={vehicles} />}
            {activeView === 'compliance' && <ComplianceView drivers={drivers} onRemind={(m) => flash(m)} />}
            {activeView === 'reports' && <ReportsView vehicles={vehicles} drivers={drivers} trips={trips} expenses={expenses} maintenance={maintenance} onExport={(m) => flash(m)} />}
            {activeView === 'mesh' && <MobilityMesh tickets={tickets} simOn={simOn} setSimOn={setSimOn} onReset={() => { setTickets([]); flash('Ledger reset') }} />}
            {activeView === 'ticketing' && <TicketingView onBook={(p) => { const t = bookTicket(p); if (t) flash(`Ticket issued · ${t.hash.slice(0, 10)}… · ₹${t.fare.toFixed(0)}`) }} tickets={tickets} />}
            {activeView === 'settlement' && <SettlementView tickets={tickets} onExport={(m) => flash(m)} />}
          </div>
        </main>
      </div>

      {/* ---------------- Dispatch modal ---------------- */}
      {dispatchOpen && (
        <DispatchModal
          vehicles={availVehicles}
          drivers={availDrivers}
          onClose={() => setDispatchOpen(false)}
          onDispatch={dispatchTrip}
          onError={(m) => flash(m, 'err')}
        />
      )}

      {maintOpen && (
        <MaintenanceModal
          vehicles={vehicles.filter(v => v.status !== 'In Shop' && v.status !== 'Retired')}
          onClose={() => setMaintOpen(false)}
          onCreate={createMaintenance}
          onError={(m) => flash(m, 'err')}
        />
      )}

      {expenseOpen && (
        <ExpenseModal
          vehicles={vehicles}
          onClose={() => setExpenseOpen(false)}
          onAdd={addExpense}
          onError={(m) => flash(m, 'err')}
        />
      )}

      {cancelTarget && (
        <CancelModal
          trip={cancelTarget}
          refundPct={REFUND_PCT}
          onClose={() => setCancelTarget(null)}
          onConfirm={cancelTrip}
        />
      )}

      {/* ---------------- Toast ---------------- */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <div className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium backdrop-blur-xl shadow-2xl
            ${toast.tone === 'err' ? 'border-rose-400/30 bg-rose-500/15 text-rose-200' : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${toast.tone === 'err' ? 'bg-rose-400' : 'bg-emerald-400'} shadow-[0_0_8px] shadow-current`} />
            {toast.msg}
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Dashboard view                                                     */
/* ------------------------------------------------------------------ */
function Dashboard({ kpis, vehicles, trips, drivers, tickets, onComplete, onCancel }) {
  const nameOf = (id, list) => list.find(x => x.id === id)?.name || list.find(x => x.id === id)?.model || id
  const netRevenue = tickets.reduce((s, t) => s + t.fare, 0)
  const fleetRevenue = trips.reduce((s, t) => s + (t.revenue || 0), 0)
  const topCorridor = useMemo(() => {
    const m = {}
    tickets.forEach(t => { const k = `${t.from} → ${t.to}`; m[k] = (m[k] || 0) + 1 })
    const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0]
    return top ? { route: top[0], n: top[1] } : null
  }, [tickets])
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Icon.truck} label="Active Vehicles" value={kpis.active} sub={`${kpis.available} available · ${kpis.inShop} in shop`} accent="bg-sky-500" />
        <Kpi icon={Icon.users} label="Drivers On Duty" value={kpis.onDuty} sub={`${drivers.length} total drivers`} accent="bg-emerald-500" />
        <Kpi icon={Icon.send} label="Active Trips" value={kpis.activeTrips} sub="Currently dispatched" accent="bg-indigo-500" />
        <FleetGauge value={kpis.utilization} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* fleet snapshot */}
        <Glass className="lg:col-span-2 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-white">Multi-Modal Fleet</h2>
            <div className="flex items-center gap-1.5">
              {['Road', 'Bus', 'Rail', 'Air'].map(m => {
                const n = vehicles.filter(v => v.mode === m).length
                return n ? <span key={m} className="inline-flex items-center gap-1"><ModeBadge mode={m} /><span className="text-xs text-slate-500">{n}</span></span> : null
              })}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {vehicles.map(v => (
              <div key={v.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-white">{v.model}</p>
                    <ModeBadge mode={v.mode} />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{v.registration} · {v.capacity.toLocaleString('en-IN')} kg</p>
                </div>
                <Pill status={v.status} />
              </div>
            ))}
          </div>
        </Glass>

        {/* MaaS network + active trips column */}
        <div className="space-y-6">
        <Glass className="relative overflow-hidden p-5">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-500 opacity-20 blur-2xl" />
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Mobility Network</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300 ring-1 ring-cyan-400/30">MaaS · live</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-[11px] text-slate-500">Commuters</p>
              <p className="mt-0.5 text-xl font-semibold text-white">{tickets.length}</p>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-[11px] text-slate-500">Network Revenue</p>
              <p className="mt-0.5 text-xl font-semibold text-cyan-300">{inr(netRevenue)}</p>
            </div>
          </div>
          {topCorridor && (
            <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
              <p className="text-[11px] text-slate-500">Busiest corridor</p>
              <p className="mt-0.5 truncate text-sm text-white">{topCorridor.route} <span className="text-xs text-slate-500">· {topCorridor.n} trips</span></p>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3 py-2.5">
            <span className="text-xs text-emerald-200">Enterprise Revenue</span>
            <span className="text-sm font-semibold text-emerald-300">{inr(fleetRevenue + netRevenue)}</span>
          </div>
        </Glass>

        {/* active trips */}
        <Glass className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Active Deliveries</h2>
          <div className="space-y-3">
            {trips.filter(t => t.status === 'Dispatched').length === 0 && (
              <p className="text-sm text-slate-500">No active trips.</p>
            )}
            {trips.filter(t => t.status === 'Dispatched').map(t => (
              <div key={t.id} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-300">{t.id}</p>
                  <Pill status={t.status} />
                </div>
                <p className="mt-2 flex items-center gap-2 text-sm text-white">{t.source} <span className="text-slate-500">→</span> {t.destination} {t.womenSafety && <SafetyBadge small />}</p>
                <p className="mt-1 text-xs text-slate-500">{nameOf(t.driverId, drivers)} · {nameOf(t.vehicleId, vehicles)} · {t.weight} kg</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => onComplete(t)}
                    className="flex-1 rounded-lg bg-white/5 py-2 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/20 transition hover:bg-emerald-400/10">
                    Complete
                  </button>
                  <button onClick={() => onCancel(t)}
                    className="flex-1 rounded-lg bg-white/5 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/20 transition hover:bg-rose-400/10">
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Glass>
        </div>
      </div>
    </div>
  )
}

function FleetGauge({ value }) {
  return (
    <Glass className="p-5 relative overflow-hidden">
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500 blur-2xl opacity-30" />
      <p className="text-[13px] font-medium text-slate-400">Fleet Utilization</p>
      <div className="mt-3 flex items-end gap-3">
        <p className="text-3xl font-semibold tracking-tight text-white">{value}%</p>
        <Icon.gauge className="mb-1 h-5 w-5 text-slate-500" />
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 transition-all duration-500" style={{ width: `${value}%` }} />
      </div>
    </Glass>
  )
}

/* ------------------------------------------------------------------ */
/*  Tables                                                             */
/* ------------------------------------------------------------------ */
/* ---- reusable search / filter / sort toolbar ---- */
function Toolbar({ search, setSearch, filter, setFilter, filterOptions, placeholder }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={placeholder}
          className="w-56 rounded-lg border border-white/10 bg-white/5 py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/20" />
      </div>
      <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5">
        {['All', ...filterOptions].map(o => (
          <button key={o} onClick={() => setFilter(o)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${filter === o ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  )
}

function SortHead({ col, sortKey, sortDir, onSort, sortable }) {
  const active = sortKey === col.key
  return (
    <th className="px-5 py-3 font-medium">
      {sortable && col.key ? (
        <button onClick={() => onSort(col.key)} className={`inline-flex items-center gap-1 transition hover:text-slate-300 ${active ? 'text-slate-300' : ''}`}>
          {col.label}
          <span className="text-[10px]">{active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}</span>
        </button>
      ) : col.label}
    </th>
  )
}

function TableShell({ title, count, columns, children, toolbar, sortKey, sortDir, onSort }) {
  const cols = columns.map(c => typeof c === 'string' ? { label: c } : c)
  return (
    <Glass className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-slate-400">{count} records</span>
        </div>
        {toolbar}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-500">
              {cols.map((c, i) => <SortHead key={i} col={c} sortKey={sortKey} sortDir={sortDir} onSort={onSort} sortable={!!onSort} />)}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">{children}</tbody>
        </table>
      </div>
    </Glass>
  )
}

/* ---- shared search + filter + sort state ---- */
function useFilterSort(rows, { fields, statusKey = 'status', defaultSort }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [sortKey, setSortKey] = useState(defaultSort || null)
  const [sortDir, setSortDir] = useState('asc')
  const onSort = (k) => {
    if (sortKey === k) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(k); setSortDir('asc') }
  }
  const out = useMemo(() => {
    let r = rows
    if (search.trim()) {
      const q = search.toLowerCase()
      r = r.filter(x => fields.some(f => String(x[f] ?? '').toLowerCase().includes(q)))
    }
    if (filter !== 'All') r = r.filter(x => x[statusKey] === filter)
    if (sortKey) {
      r = [...r].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey]
        const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv))
        return sortDir === 'asc' ? cmp : -cmp
      })
    }
    return r
  }, [rows, search, filter, sortKey, sortDir])
  return { out, search, setSearch, filter, setFilter, sortKey, sortDir, onSort }
}

function VehicleTable({ vehicles }) {
  const [mode, setMode] = useState('All')
  const scoped = mode === 'All' ? vehicles : vehicles.filter(v => v.mode === mode)
  const fs = useFilterSort(scoped, { fields: ['id', 'registration', 'model', 'type'] })
  return (
    <TableShell title="Vehicle Registry" count={fs.out.length}
      sortKey={fs.sortKey} sortDir={fs.sortDir} onSort={fs.onSort}
      toolbar={
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-0.5">
            {['All', 'Road', 'Bus', 'Rail', 'Air'].map(o => (
              <button key={o} onClick={() => setMode(o)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${mode === o ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'}`}>{o}</button>
            ))}
          </div>
          <Toolbar search={fs.search} setSearch={fs.setSearch} filter={fs.filter} setFilter={fs.setFilter}
            filterOptions={['Available', 'On Trip', 'In Shop', 'Retired']} placeholder="Search vehicles…" />
        </div>
      }
      columns={[{label:'ID',key:'id'},{label:'Registration',key:'registration'},{label:'Asset',key:'model'},{label:'Mode',key:'mode'},{label:'Capacity',key:'capacity'},{label:'Status',key:'status'}]}>
      {fs.out.map(v => (
        <tr key={v.id} className="text-slate-300 transition hover:bg-white/[0.03]">
          <td className="px-5 py-4 font-mono text-xs text-slate-500">{v.id}</td>
          <td className="px-5 py-4 font-medium text-white">{v.registration}</td>
          <td className="px-5 py-4">
            <div className="text-white">{v.model}</div>
            <div className="text-xs text-slate-500">{v.type}</div>
          </td>
          <td className="px-5 py-4"><ModeBadge mode={v.mode} /></td>
          <td className="px-5 py-4">{v.capacity.toLocaleString('en-IN')} kg</td>
          <td className="px-5 py-4"><Pill status={v.status} /></td>
        </tr>
      ))}
      {fs.out.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-500">No vehicles match.</td></tr>}
    </TableShell>
  )
}

function DriverTable({ drivers }) {
  const fs = useFilterSort(drivers, { fields: ['id', 'name', 'license'] })
  return (
    <TableShell title="Driver Management" count={fs.out.length}
      sortKey={fs.sortKey} sortDir={fs.sortDir} onSort={fs.onSort}
      toolbar={<Toolbar search={fs.search} setSearch={fs.setSearch} filter={fs.filter} setFilter={fs.setFilter}
        filterOptions={['Available', 'On Trip', 'Off Duty', 'Suspended']} placeholder="Search drivers…" />}
      columns={[{label:'ID',key:'id'},{label:'Name',key:'name'},{label:'License',key:'license'},{label:'Expiry',key:'licenseExpiry'},{label:'Safety',key:'safetyScore'},{label:'Women Safety',key:'womenSafetyCertified'},{label:'Status',key:'status'}]}>
      {fs.out.map(d => (
        <tr key={d.id} className="text-slate-300 transition hover:bg-white/[0.03]">
          <td className="px-5 py-4 font-mono text-xs text-slate-500">{d.id}</td>
          <td className="px-5 py-4 font-medium text-white">{d.name}</td>
          <td className="px-5 py-4 font-mono text-xs text-slate-400">{d.license}<div className="text-[10px] text-slate-600">{d.category}</div></td>
          <td className="px-5 py-4">
            {(() => { const l = licenseState(d.licenseExpiry); return (
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${l.chip} ${l.tone}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${l.dot}`} /> {l.label}
              </span>
            )})()}
            <div className="mt-0.5 text-[10px] text-slate-600">{d.licenseExpiry}</div>
          </td>
          <td className="px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                <div className={`h-full rounded-full ${d.safetyScore >= 90 ? 'bg-emerald-400' : d.safetyScore >= 80 ? 'bg-amber-400' : 'bg-rose-400'}`} style={{ width: `${d.safetyScore}%` }} />
              </div>
              <span className="text-xs text-slate-400">{d.safetyScore}</span>
            </div>
          </td>
          <td className="px-5 py-4">
            {d.womenSafetyCertified
              ? <SafetyBadge small />
              : <span className="text-xs text-slate-600">—</span>}
          </td>
          <td className="px-5 py-4"><Pill status={d.status} /></td>
        </tr>
      ))}
      {fs.out.length === 0 && <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500">No drivers match.</td></tr>}
    </TableShell>
  )
}

function TripTable({ trips, vehicles, drivers, onComplete, onCancel }) {
  const nameOf = (id, list, key) => list.find(x => x.id === id)?.[key] || id
  return (
    <TableShell title="Trip Management" count={trips.length}
      columns={['ID', 'Route', 'Driver', 'Vehicle', 'Cargo', 'Status', 'Refund', '']}>
      {trips.map(t => (
        <tr key={t.id} className="text-slate-300 transition hover:bg-white/[0.03]">
          <td className="px-5 py-4 font-mono text-xs text-slate-500">{t.id}</td>
          <td className="px-5 py-4">
            <div className="flex items-center gap-2 text-white">{t.source} <span className="text-slate-600">→</span> {t.destination} {t.womenSafety && <SafetyBadge small />}</div>
            {t.cancelReason && <div className="text-xs text-rose-300/70">Cancelled: {t.cancelReason}</div>}
          </td>
          <td className="px-5 py-4">{nameOf(t.driverId, drivers, 'name')}</td>
          <td className="px-5 py-4 text-slate-400">{nameOf(t.vehicleId, vehicles, 'model')}</td>
          <td className="px-5 py-4">{t.weight} kg</td>
          <td className="px-5 py-4"><Pill status={t.status} /></td>
          <td className="px-5 py-4">{t.refund ? <span className="text-amber-300">₹{t.refund.toLocaleString('en-IN')}</span> : '—'}</td>
          <td className="px-5 py-4">
            {t.status === 'Dispatched' && (
              <div className="flex gap-2">
                <button onClick={() => onComplete(t)}
                  className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/20 transition hover:bg-emerald-400/10">
                  Complete
                </button>
                <button onClick={() => onCancel(t)}
                  className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-400/20 transition hover:bg-rose-400/10">
                  Cancel
                </button>
              </div>
            )}
          </td>
        </tr>
      ))}
    </TableShell>
  )
}

/* ------------------------------------------------------------------ */
/*  Dispatch modal — with business-rule validation                     */
/* ------------------------------------------------------------------ */
function DispatchModal({ vehicles, drivers, onClose, onDispatch, onError }) {
  const [form, setForm] = useState({ source: '', destination: '', vehicleId: '', driverId: '', weight: '', distance: '', womenSafety: false })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const selectedVehicle = vehicles.find(v => v.id === form.vehicleId)
  const selectedDriver = drivers.find(d => d.id === form.driverId)
  const eligibleDrivers = form.womenSafety ? drivers.filter(d => d.womenSafetyCertified) : drivers

  const submit = (e) => {
    e.preventDefault()
    if (!form.source || !form.destination) return onError('Enter source and destination')
    if (!form.vehicleId) return onError('Select an available vehicle')
    if (!form.driverId) return onError('Select an available driver')
    const w = Number(form.weight)
    if (!w || w <= 0) return onError('Enter a valid cargo weight')
    if (selectedVehicle && w > selectedVehicle.capacity)
      return onError(`Cargo ${w}kg exceeds ${selectedVehicle.capacity}kg capacity`)
    if (!Number(form.distance) || Number(form.distance) <= 0) return onError('Enter planned distance')
    if (form.womenSafety && !selectedDriver?.womenSafetyCertified)
      return onError('Women Safety protocol requires a certified driver')
    if (selectedDriver && licenseState(selectedDriver.licenseExpiry).days < 0)
      return onError(`${selectedDriver.name}'s license has expired — cannot dispatch`)
    onDispatch(form)
  }

  const field = 'w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sky-400/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-sky-400/20'
  const label = 'mb-1.5 block text-xs font-medium text-slate-400'

  return (
    <div className="fixed inset-0 z-40 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d1017]/90 p-6 shadow-2xl backdrop-blur-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Dispatch New Trip</h2>
            <p className="text-xs text-slate-500">Only available assets are selectable</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white">✕</button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Source</label>
              <input className={field} placeholder="e.g. Andheri East" value={form.source} onChange={e => set('source', e.target.value)} />
            </div>
            <div>
              <label className={label}>Destination</label>
              <input className={field} placeholder="e.g. BKC" value={form.destination} onChange={e => set('destination', e.target.value)} />
            </div>
          </div>

          <div>
            <label className={label}>Vehicle {vehicles.length === 0 && <span className="text-rose-400">· none available</span>}</label>
            <select className={field} value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
              <option value="" className="bg-[#0d1017]">Select vehicle…</option>
              {vehicles.map(v => <option key={v.id} value={v.id} className="bg-[#0d1017]">[{v.mode}] {v.model} · {v.capacity.toLocaleString('en-IN')}kg</option>)}
            </select>
          </div>

          <div>
            <label className={label}>Driver {eligibleDrivers.length === 0 && <span className="text-rose-400">· none available</span>}</label>
            <select className={field} value={form.driverId} onChange={e => set('driverId', e.target.value)}>
              <option value="" className="bg-[#0d1017]">Select driver…</option>
              {eligibleDrivers.map(d => <option key={d.id} value={d.id} className="bg-[#0d1017]">{d.name} · safety {d.safetyScore}{d.womenSafetyCertified ? ' · WS✓' : ''}</option>)}
            </select>
          </div>

          <button type="button" onClick={() => { set('womenSafety', !form.womenSafety); if (!form.womenSafety) set('driverId', '') }}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${form.womenSafety ? 'border-pink-400/40 bg-pink-400/10' : 'border-white/10 bg-white/5 hover:bg-white/[0.07]'}`}>
            <span className="flex items-center gap-2">
              <Icon.shield className={`h-4 w-4 ${form.womenSafety ? 'text-pink-300' : 'text-slate-400'}`} />
              <span>
                <span className={`block text-sm font-medium ${form.womenSafety ? 'text-pink-200' : 'text-white'}`}>Women Safety Protocol</span>
                <span className="block text-xs text-slate-500">SOS + live tracking · certified drivers only</span>
              </span>
            </span>
            <span className={`relative h-5 w-9 rounded-full transition ${form.womenSafety ? 'bg-pink-400' : 'bg-white/15'}`}>
              <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${form.womenSafety ? 'left-4' : 'left-0.5'}`} />
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>
                Cargo Weight (kg)
                {selectedVehicle && <span className="text-slate-500"> · max {selectedVehicle.capacity}kg</span>}
              </label>
              <input type="number" className={field} placeholder="e.g. 450" value={form.weight} onChange={e => set('weight', e.target.value)} />
            </div>
            <div>
              <label className={label}>Planned Distance (km)</label>
              <input type="number" className={field} placeholder="e.g. 30" value={form.distance} onChange={e => set('distance', e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10">Cancel</button>
            <button type="submit" className="flex-1 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]">Dispatch</button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Shared modal shell + field styles                                  */
/* ------------------------------------------------------------------ */
const fieldCls = 'w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-sky-400/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-sky-400/20'
const labelCls = 'mb-1.5 block text-xs font-medium text-slate-400'

function ModalShell({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d1017]/90 p-6 shadow-2xl backdrop-blur-2xl">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/5 hover:text-white">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Maintenance                                                        */
/* ------------------------------------------------------------------ */
function MaintenanceTable({ maintenance, vehicles, onClose }) {
  const modelOf = (id) => vehicles.find(v => v.id === id)?.model || id
  return (
    <TableShell title="Maintenance Logs" count={maintenance.length}
      columns={['ID', 'Vehicle', 'Reason', 'Cost', 'Date', 'Status', '']}>
      {maintenance.map(m => (
        <tr key={m.id} className="text-slate-300 transition hover:bg-white/[0.03]">
          <td className="px-5 py-4 font-mono text-xs text-slate-500">{m.id}</td>
          <td className="px-5 py-4 font-medium text-white">{modelOf(m.vehicleId)}</td>
          <td className="px-5 py-4">{m.reason}</td>
          <td className="px-5 py-4">₹{m.cost.toLocaleString('en-IN')}</td>
          <td className="px-5 py-4 text-slate-400">{m.date}</td>
          <td className="px-5 py-4">
            <Pill status={m.status === 'Open' ? 'In Shop' : 'Available'} />
          </td>
          <td className="px-5 py-4">
            {m.status === 'Open' && (
              <button onClick={() => onClose(m)}
                className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/20 transition hover:bg-emerald-400/10">
                Close
              </button>
            )}
          </td>
        </tr>
      ))}
    </TableShell>
  )
}

function MaintenanceModal({ vehicles, onClose, onCreate, onError }) {
  const [form, setForm] = useState({ vehicleId: '', reason: '', cost: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    if (!form.vehicleId) return onError('Select a vehicle')
    if (!form.reason.trim()) return onError('Enter a maintenance reason')
    if (!Number(form.cost) || Number(form.cost) < 0) return onError('Enter a valid cost')
    onCreate(form)
  }
  return (
    <ModalShell title="Log Maintenance" subtitle="Vehicle will switch to In Shop and leave the dispatch pool" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={labelCls}>Vehicle {vehicles.length === 0 && <span className="text-rose-400">· none eligible</span>}</label>
          <select className={fieldCls} value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
            <option value="" className="bg-[#0d1017]">Select vehicle…</option>
            {vehicles.map(v => <option key={v.id} value={v.id} className="bg-[#0d1017]">{v.model} · {v.registration} · {v.status}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Reason</label>
          <input className={fieldCls} placeholder="e.g. Oil Change, Brake Service" value={form.reason} onChange={e => set('reason', e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Estimated Cost (₹)</label>
          <input type="number" className={fieldCls} placeholder="e.g. 4200" value={form.cost} onChange={e => set('cost', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10">Cancel</button>
          <button type="submit" className="flex-1 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition hover:brightness-110 active:scale-[0.98]">Open Log</button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ------------------------------------------------------------------ */
/*  Fuel & Expenses — with per-vehicle operational cost rollup         */
/* ------------------------------------------------------------------ */
function ExpenseView({ expenses, maintenance, vehicles }) {
  const rollup = useMemo(() => vehicles.map(v => {
    const fuel = expenses.filter(e => e.vehicleId === v.id && e.type === 'Fuel').reduce((s, e) => s + e.cost, 0)
    const other = expenses.filter(e => e.vehicleId === v.id && e.type !== 'Fuel').reduce((s, e) => s + e.cost, 0)
    const maint = maintenance.filter(m => m.vehicleId === v.id).reduce((s, m) => s + m.cost, 0)
    return { ...v, fuel, other, maint, total: fuel + other + maint }
  }), [expenses, maintenance, vehicles])

  const totals = rollup.reduce((a, r) => ({ fuel: a.fuel + r.fuel, maint: a.maint + r.maint, total: a.total + r.total }), { fuel: 0, maint: 0, total: 0 })
  const inr = (n) => '₹' + n.toLocaleString('en-IN')

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi icon={Icon.fuel} label="Total Fuel Cost" value={inr(totals.fuel)} sub="Across fleet" accent="bg-sky-500" />
        <Kpi icon={Icon.wrench} label="Total Maintenance" value={inr(totals.maint)} sub="Open + closed logs" accent="bg-amber-500" />
        <Kpi icon={Icon.gauge} label="Operational Cost" value={inr(totals.total)} sub="Fuel + Maintenance + Other" accent="bg-indigo-500" />
      </div>

      <TableShell title="Per-Vehicle Operational Cost" count={rollup.length}
        columns={['Vehicle', 'Fuel', 'Maintenance', 'Other', 'Total', 'Status']}>
        {rollup.map(r => (
          <tr key={r.id} className="text-slate-300 transition hover:bg-white/[0.03]">
            <td className="px-5 py-4 font-medium text-white">{r.model} <span className="text-xs text-slate-500">· {r.registration}</span></td>
            <td className="px-5 py-4">{inr(r.fuel)}</td>
            <td className="px-5 py-4">{inr(r.maint)}</td>
            <td className="px-5 py-4">{inr(r.other)}</td>
            <td className="px-5 py-4 font-semibold text-white">{inr(r.total)}</td>
            <td className="px-5 py-4"><Pill status={r.status} /></td>
          </tr>
        ))}
      </TableShell>

      <TableShell title="Expense Ledger" count={expenses.length}
        columns={['ID', 'Vehicle', 'Type', 'Liters', 'Cost', 'Date']}>
        {expenses.map(e => (
          <tr key={e.id} className="text-slate-300 transition hover:bg-white/[0.03]">
            <td className="px-5 py-4 font-mono text-xs text-slate-500">{e.id}</td>
            <td className="px-5 py-4 font-medium text-white">{vehicles.find(v => v.id === e.vehicleId)?.model || e.vehicleId}</td>
            <td className="px-5 py-4"><Pill status={e.type === 'Fuel' ? 'On Trip' : 'Available'} /></td>
            <td className="px-5 py-4 text-slate-400">{e.liters ? `${e.liters} L` : '—'}</td>
            <td className="px-5 py-4">{inr(e.cost)}</td>
            <td className="px-5 py-4 text-slate-400">{e.date}</td>
          </tr>
        ))}
      </TableShell>
    </div>
  )
}

function ExpenseModal({ vehicles, onClose, onAdd, onError }) {
  const [form, setForm] = useState({ vehicleId: '', type: 'Fuel', liters: '', cost: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    if (!form.vehicleId) return onError('Select a vehicle')
    if (form.type === 'Fuel' && (!Number(form.liters) || Number(form.liters) <= 0)) return onError('Enter liters for a fuel log')
    if (!Number(form.cost) || Number(form.cost) <= 0) return onError('Enter a valid cost')
    onAdd(form)
  }
  return (
    <ModalShell title="Add Expense" subtitle="Record a fuel log or other operating expense" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={labelCls}>Vehicle</label>
          <select className={fieldCls} value={form.vehicleId} onChange={e => set('vehicleId', e.target.value)}>
            <option value="" className="bg-[#0d1017]">Select vehicle…</option>
            {vehicles.map(v => <option key={v.id} value={v.id} className="bg-[#0d1017]">{v.model} · {v.registration}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select className={fieldCls} value={form.type} onChange={e => set('type', e.target.value)}>
            {['Fuel', 'Toll', 'Parking', 'Other'].map(t => <option key={t} value={t} className="bg-[#0d1017]">{t}</option>)}
          </select>
        </div>
        {form.type === 'Fuel' && (
          <div>
            <label className={labelCls}>Liters</label>
            <input type="number" className={fieldCls} placeholder="e.g. 45" value={form.liters} onChange={e => set('liters', e.target.value)} />
          </div>
        )}
        <div>
          <label className={labelCls}>Cost (₹)</label>
          <input type="number" className={fieldCls} placeholder="e.g. 4185" value={form.cost} onChange={e => set('cost', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10">Cancel</button>
          <button type="submit" className="flex-1 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-[0.98]">Save Expense</button>
        </div>
      </form>
    </ModalShell>
  )
}

/* ------------------------------------------------------------------ */
/*  Cancel trip + refund                                               */
/* ------------------------------------------------------------------ */
function CancelModal({ trip, refundPct, onClose, onConfirm }) {
  const reasons = Object.keys(refundPct)
  const [reason, setReason] = useState(reasons[0])
  const pct = refundPct[reason] ?? 0.5
  const refund = Math.round((trip.revenue || 0) * pct)
  return (
    <ModalShell title="Cancel Trip" subtitle={`${trip.id} · ${trip.source} → ${trip.destination}`} onClose={onClose}>
      <div className="space-y-4">
        <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-3 text-xs text-rose-200/80">
          Cancelling restores the vehicle and driver to Available and issues a refund based on the reason.
        </div>
        <div>
          <label className={labelCls}>Cancellation Reason</label>
          <select className={fieldCls} value={reason} onChange={e => setReason(e.target.value)}>
            {reasons.map(r => <option key={r} value={r} className="bg-[#0d1017]">{r} · {Math.round((refundPct[r]) * 100)}% refund</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="flex items-center gap-2">
            <Icon.refund className="h-4 w-4 text-amber-300" />
            <span className="text-sm text-slate-300">Refund due</span>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-amber-300">₹{refund.toLocaleString('en-IN')}</p>
            <p className="text-[11px] text-slate-500">{Math.round(pct * 100)}% of ₹{(trip.revenue || 0).toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10">Keep Trip</button>
          <button onClick={() => onConfirm({ trip, reason })}
            className="flex-1 rounded-xl bg-gradient-to-br from-rose-400 to-red-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.98]">
            Cancel & Refund
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

/* ------------------------------------------------------------------ */
/*  Reports & Analytics                                                */
/* ------------------------------------------------------------------ */
function downloadCSV(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map(r => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

function BarChart({ data, unit = '', accent = 'from-sky-400 to-indigo-500' }) {
  const max = Math.max(...data.map(d => Math.abs(d.value)), 1)
  return (
    <div className="space-y-3">
      {data.map(d => (
        <div key={d.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-slate-400">{d.label}</span>
            <span className="font-medium text-white">{d.display ?? `${d.value}${unit}`}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
            <div className={`h-full rounded-full bg-gradient-to-r ${d.value < 0 ? 'from-rose-400 to-rose-500' : accent} transition-all duration-500`}
              style={{ width: `${Math.max((Math.abs(d.value) / max) * 100, 3)}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function ReportsView({ vehicles, drivers, trips, expenses, maintenance, onExport }) {
  const rows = useMemo(() => vehicles.map(v => {
    const vTrips = trips.filter(t => t.vehicleId === v.id)
    const distance = vTrips.reduce((s, t) => s + (t.distance || 0), 0)
    const revenue = vTrips.reduce((s, t) => s + (t.revenue || 0), 0)
    const fuelLiters = expenses.filter(e => e.vehicleId === v.id && e.type === 'Fuel').reduce((s, e) => s + (e.liters || 0), 0)
    const fuelCost = expenses.filter(e => e.vehicleId === v.id && e.type === 'Fuel').reduce((s, e) => s + e.cost, 0)
    const otherCost = expenses.filter(e => e.vehicleId === v.id && e.type !== 'Fuel').reduce((s, e) => s + e.cost, 0)
    const maintCost = maintenance.filter(m => m.vehicleId === v.id).reduce((s, m) => s + m.cost, 0)
    const opCost = fuelCost + maintCost + otherCost
    const efficiency = fuelLiters ? distance / fuelLiters : 0
    const roi = v.acquisitionCost ? ((revenue - (maintCost + fuelCost)) / v.acquisitionCost) * 100 : 0
    return { ...v, distance, revenue, fuelLiters, fuelCost, maintCost, otherCost, opCost, efficiency, roi }
  }), [vehicles, trips, expenses, maintenance])

  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
  const fleetUtil = vehicles.length ? Math.round((vehicles.filter(v => v.status === 'On Trip').length / vehicles.length) * 100) : 0
  const totalOp = rows.reduce((s, r) => s + r.opCost, 0)
  const totalRev = rows.reduce((s, r) => s + r.revenue, 0)

  const exportRows = () => {
    downloadCSV('transitops-fleet-report.csv', [
      ['Vehicle', 'Registration', 'Distance (km)', 'Fuel (L)', 'Fuel Cost', 'Maintenance', 'Other', 'Operational Cost', 'Revenue', 'Fuel Efficiency (km/L)', 'ROI (%)'],
      ...rows.map(r => [r.model, r.registration, r.distance, r.fuelLiters, r.fuelCost, r.maintCost, r.otherCost, r.opCost, r.revenue, r.efficiency.toFixed(2), r.roi.toFixed(1)]),
    ])
    onExport('Fleet report exported as CSV')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">Analytics computed live from trips, fuel logs and maintenance.</p>
        <div className="flex items-center gap-2">
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-400/10">
            <Icon.chart className="h-4 w-4" /> Export PDF
          </button>
          <button onClick={exportRows}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/10">
            <Icon.download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Icon.gauge} label="Fleet Utilization" value={`${fleetUtil}%`} sub="Vehicles on trip" accent="bg-indigo-500" />
        <Kpi icon={Icon.chart} label="Total Revenue" value={inr(totalRev)} sub="All trips" accent="bg-emerald-500" />
        <Kpi icon={Icon.fuel} label="Operational Cost" value={inr(totalOp)} sub="Fuel + Maint + Other" accent="bg-amber-500" />
        <Kpi icon={Icon.bolt} label="Net Margin" value={inr(totalRev - totalOp)} sub={`${totalRev ? Math.round(((totalRev - totalOp) / totalRev) * 100) : 0}% of revenue`} accent="bg-sky-500" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Glass className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Fuel Efficiency <span className="text-slate-500 font-normal">(km / L)</span></h2>
          <BarChart accent="from-sky-400 to-cyan-400"
            data={rows.map(r => ({ label: r.model, value: Number(r.efficiency.toFixed(2)), display: r.fuelLiters ? `${r.efficiency.toFixed(1)} km/L` : 'no fuel data' }))} />
        </Glass>

        <Glass className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Vehicle ROI <span className="text-slate-500 font-normal">(Revenue − Costs) / Acquisition</span></h2>
          <BarChart accent="from-emerald-400 to-teal-400"
            data={rows.map(r => ({ label: r.model, value: Number(r.roi.toFixed(1)), display: `${r.roi.toFixed(1)}%` }))} />
        </Glass>
      </div>

      <TableShell title="Fleet Performance Report" count={rows.length}
        columns={['Vehicle', 'Distance', 'Fuel', 'Op. Cost', 'Revenue', 'Efficiency', 'ROI']}>
        {rows.map(r => (
          <tr key={r.id} className="text-slate-300 transition hover:bg-white/[0.03]">
            <td className="px-5 py-4 font-medium text-white">{r.model}</td>
            <td className="px-5 py-4">{r.distance} km</td>
            <td className="px-5 py-4 text-slate-400">{r.fuelLiters ? `${r.fuelLiters} L` : '—'}</td>
            <td className="px-5 py-4">{inr(r.opCost)}</td>
            <td className="px-5 py-4">{inr(r.revenue)}</td>
            <td className="px-5 py-4">{r.fuelLiters ? `${r.efficiency.toFixed(1)} km/L` : '—'}</td>
            <td className={`px-5 py-4 font-semibold ${r.roi < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{r.roi.toFixed(1)}%</td>
          </tr>
        ))}
      </TableShell>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Compliance — Safety Officer: license validity & reminders          */
/* ------------------------------------------------------------------ */
function ComplianceView({ drivers, onRemind }) {
  const rows = drivers.map(d => ({ ...d, lic: licenseState(d.licenseExpiry) })).sort((a, b) => a.lic.days - b.lic.days)
  const expired = rows.filter(r => r.lic.days < 0)
  const soon = rows.filter(r => r.lic.days >= 0 && r.lic.days <= 30)
  const certified = drivers.filter(d => d.womenSafetyCertified).length
  const avgSafety = drivers.length ? Math.round(drivers.reduce((s, d) => s + d.safetyScore, 0) / drivers.length) : 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi icon={Icon.shield} label="Expired Licenses" value={expired.length} sub="Blocked from dispatch" accent="bg-rose-500" />
        <Kpi icon={Icon.refund} label="Expiring ≤ 30 days" value={soon.length} sub="Action needed" accent="bg-amber-500" />
        <Kpi icon={Icon.users} label="Women-Safety Certified" value={`${certified}/${drivers.length}`} sub="Drivers" accent="bg-pink-500" />
        <Kpi icon={Icon.gauge} label="Avg Safety Score" value={avgSafety} sub="Fleet-wide" accent="bg-emerald-500" />
      </div>

      {(expired.length > 0 || soon.length > 0) && (
        <Glass className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">License Renewal Reminders</h2>
            <button onClick={() => onRemind(`Renewal emails queued for ${expired.length + soon.length} driver(s)`)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-400/10">
              ✉️ Email all flagged
            </button>
          </div>
          <div className="space-y-2">
            {[...expired, ...soon].map(r => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-white">{r.name} <span className="text-xs text-slate-500">· {r.license} · {r.contact}</span></p>
                  <p className="text-xs text-slate-500">Expires {r.licenseExpiry}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${r.lic.chip} ${r.lic.tone}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${r.lic.dot}`} /> {r.lic.days < 0 ? `Expired ${-r.lic.days}d ago` : r.lic.label}
                  </span>
                  <button onClick={() => onRemind(`Reminder sent to ${r.name}`)}
                    className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10">Remind</button>
                </div>
              </div>
            ))}
          </div>
        </Glass>
      )}

      <TableShell title="Driver Compliance Register" count={rows.length}
        columns={['Driver', 'Category', 'License Expiry', 'Status', 'Women Safety', 'Dispatch Eligible']}>
        {rows.map(r => (
          <tr key={r.id} className="text-slate-300 transition hover:bg-white/[0.03]">
            <td className="px-5 py-4 font-medium text-white">{r.name}<div className="text-xs text-slate-500">{r.contact}</div></td>
            <td className="px-5 py-4 text-slate-400">{r.category}</td>
            <td className="px-5 py-4">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${r.lic.chip} ${r.lic.tone}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${r.lic.dot}`} /> {r.lic.label}
              </span>
              <div className="mt-0.5 text-[10px] text-slate-600">{r.licenseExpiry}</div>
            </td>
            <td className="px-5 py-4"><Pill status={r.status} /></td>
            <td className="px-5 py-4">{r.womenSafetyCertified ? <SafetyBadge small /> : <span className="text-xs text-slate-600">—</span>}</td>
            <td className="px-5 py-4">
              {r.lic.days < 0 || r.status === 'Suspended'
                ? <span className="text-xs font-medium text-rose-300">Blocked</span>
                : <span className="text-xs font-medium text-emerald-300">Eligible</span>}
            </td>
          </tr>
        ))}
      </TableShell>
    </div>
  )
}

/* ================================================================== */
/*  TransitOS MaaS · Mobility Network                                  */
/* ================================================================== */

// project [lng,lat] into an SVG box, using the station bounding box
const MESH_W = 760, MESH_H = 520, MESH_PAD = 44
const bounds = (() => {
  const lngs = STATIONS.map(s => MUMBAI_LOCATIONS[s][0]), lats = STATIONS.map(s => MUMBAI_LOCATIONS[s][1])
  return { minLng: Math.min(...lngs), maxLng: Math.max(...lngs), minLat: Math.min(...lats), maxLat: Math.max(...lats) }
})()
function project([lng, lat]) {
  const { minLng, maxLng, minLat, maxLat } = bounds
  const x = MESH_PAD + ((lng - minLng) / (maxLng - minLng)) * (MESH_W - 2 * MESH_PAD)
  const y = MESH_PAD + ((maxLat - lat) / (maxLat - minLat)) * (MESH_H - 2 * MESH_PAD)
  return [x, y]
}
function trafficColor(count) {
  if (count > 10) return '#f87171'   // red — high
  if (count > 3) return '#fbbf24'    // amber — medium
  return '#22d3ee'                   // cyan — low
}

function MobilityMesh({ tickets, simOn, setSimOn, onReset }) {
  const routeCount = useMemo(() => {
    const m = {}
    tickets.forEach(t => { const k = `${t.from}→${t.to}`; m[k] = (m[k] || 0) + 1 })
    return m
  }, [tickets])
  const zoneCount = useMemo(() => {
    const m = {}
    tickets.forEach(t => { m[t.from] = (m[t.from] || 0) + 1 })
    return m
  }, [tickets])

  const revenue = tickets.reduce((s, t) => s + t.fare, 0)
  const avgDist = tickets.length ? tickets.reduce((s, t) => s + t.dist, 0) / tickets.length : 0
  const activeZones = new Set(tickets.map(t => t.from)).size
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Kpi icon={Icon.users} label="Total Commuters" value={tickets.length} sub="Ledger entries" accent="bg-cyan-500" />
        <Kpi icon={Icon.chart} label="Network Revenue" value={inr(revenue)} sub="All modes" accent="bg-emerald-500" />
        <Kpi icon={Icon.mesh} label="Avg Distance" value={`${avgDist.toFixed(1)} km`} sub="Per journey" accent="bg-indigo-500" />
        <Kpi icon={Icon.ticket} label="Active Zones" value={activeZones} sub={`${STATIONS.length} stations`} accent="bg-sky-500" />
      </div>

      <Glass className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Real-time Mobility Mesh</h2>
            <p className="text-xs text-slate-500">Optimistic offline validation · trips sync to the settlement ledger</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSimOn(!simOn)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${simOn ? 'bg-gradient-to-br from-cyan-400 to-sky-500 text-white shadow-lg shadow-cyan-500/25' : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${simOn ? 'bg-white animate-pulse' : 'bg-slate-500'}`} />
              {simOn ? 'Live Simulation ON' : 'Start Live Simulation'}
            </button>
            <button onClick={onReset} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-400/10">Reset</button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-[#060a12] ring-1 ring-white/5">
          <svg viewBox={`0 0 ${MESH_W} ${MESH_H}`} className="w-full" style={{ minWidth: 520 }}>
            <defs>
              <radialGradient id="sea" cx="55%" cy="45%" r="75%">
                <stop offset="0%" stopColor="#0b1f38" />
                <stop offset="100%" stopColor="#060b16" />
              </radialGradient>
              <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#16324a" />
                <stop offset="100%" stopColor="#0e2334" />
              </linearGradient>
            </defs>

            {/* Arabian Sea base */}
            <rect x="0" y="0" width={MESH_W} height={MESH_H} fill="url(#sea)" />

            {/* graticule */}
            <g stroke="#1e3a52" strokeWidth="0.5" opacity="0.5">
              {[95, 190, 285, 380, 475, 570, 665].map(x => <line key={'v' + x} x1={x} y1="0" x2={x} y2={MESH_H} />)}
              {[104, 208, 312, 416].map(y => <line key={'h' + y} x1="0" y1={y} x2={MESH_W} y2={y} />)}
            </g>

            {/* Mumbai peninsula + suburbs (land under the western/central stations) */}
            <path d="M 40 120 C 28 200 30 280 55 330 C 75 390 92 450 112 500 L 150 500 C 185 440 230 390 270 340 C 295 300 300 260 275 215 C 255 180 200 150 165 150 C 120 150 60 120 40 120 Z"
              fill="url(#land)" stroke="#2a5578" strokeWidth="1.2" strokeOpacity="0.7" />
            {/* Eastern mainland — Thane, Kalyan, Navi Mumbai, Panvel */}
            <path d="M 340 90 C 360 70 380 55 400 44 L 760 44 L 760 520 L 330 520 C 360 470 390 430 410 390 C 435 340 445 300 430 255 C 415 215 380 150 355 120 C 348 108 342 99 340 90 Z"
              fill="url(#land)" stroke="#2a5578" strokeWidth="1.2" strokeOpacity="0.7" />

            {/* water labels */}
            <text x="150" y="70" fontSize="11" fill="#3b6a8f" letterSpacing="2" opacity="0.8">ARABIAN SEA</text>
            <text x="300" y="300" fontSize="9" fill="#3b6a8f" letterSpacing="1.5" opacity="0.7" transform="rotate(-58 300 300)">THANE CREEK</text>

            {/* arcs */}
            {tickets.slice(0, 200).map((t, i) => {
              const [x1, y1] = project(getCoords(t.from)), [x2, y2] = project(getCoords(t.to))
              const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.28
              const c = trafficColor(routeCount[`${t.from}→${t.to}`] || 1)
              return <path key={t.hash + i} d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={c} strokeWidth="1.4" strokeOpacity="0.5" />
            })}
            {/* station nodes */}
            {STATIONS.map(s => {
              const [x, y] = project(MUMBAI_LOCATIONS[s])
              const c = zoneCount[s] || 0
              const r = 3 + Math.min(c, 12) * 0.7
              const col = c > 0 ? trafficColor(c) : '#475569'
              return (
                <g key={s}>
                  {c > 0 && <circle cx={x} cy={y} r={r + 4} fill={col} opacity="0.15" />}
                  <circle cx={x} cy={y} r={r} fill={col} stroke="#0b0f17" strokeWidth="1" />
                  {c > 1 && <text x={x + r + 3} y={y + 3} fontSize="8.5" fill="#94a3b8">{s.replace(/ \(.*\)/, '')}</text>}
                </g>
              )
            })}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: '#22d3ee' }} /> Low traffic</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: '#fbbf24' }} /> Medium</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: '#f87171' }} /> High density</span>
          <span className="ml-auto">Node size = departures · arc = journey</span>
        </div>
      </Glass>
    </div>
  )
}

/* ---- Ticketing (Account-Based Ticketing) ---- */
function TicketingView({ onBook, tickets }) {
  const [form, setForm] = useState({ name: 'Riya Sen', from: STATIONS[0], to: STATIONS[5], mode: TRANSIT_MODES[0] })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const dist = haversine(getCoords(form.from), getCoords(form.to))
  const fare = fareFor(dist, form.mode)
  const split = settlementSplit(fare, form.mode)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <Glass className="p-5 lg:col-span-2">
        <h2 className="mb-4 text-sm font-semibold text-white">Issue Ticket · ABT</h2>
        <form onSubmit={(e) => { e.preventDefault(); onBook(form) }} className="space-y-4">
          <div>
            <label className={labelCls}>Passenger</label>
            <input className={fieldCls} value={form.name} onChange={e => set('name', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>From</label>
              <select className={fieldCls} value={form.from} onChange={e => set('from', e.target.value)}>
                {STATIONS.map(s => <option key={s} className="bg-[#0d1017]">{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>To</label>
              <select className={fieldCls} value={form.to} onChange={e => set('to', e.target.value)}>
                {STATIONS.map(s => <option key={s} className="bg-[#0d1017]">{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Mode</label>
            <select className={fieldCls} value={form.mode} onChange={e => set('mode', e.target.value)}>
              {TRANSIT_MODES.map(m => <option key={m} className="bg-[#0d1017]">{m}</option>)}
            </select>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Distance</span><span className="text-white">{dist.toFixed(1)} km</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm text-slate-400">Fare</span>
              <span className="text-xl font-semibold text-cyan-300">₹{fare.toFixed(1)}</span>
            </div>
            <div className="mt-2 border-t border-white/5 pt-2 text-[11px] text-slate-500">Settlement · {splitLabel(split)}</div>
          </div>

          <button type="submit" disabled={form.from === form.to}
            className="w-full rounded-xl bg-gradient-to-br from-cyan-400 to-sky-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-40">
            Book & Sign to Ledger
          </button>
        </form>
      </Glass>

      <div className="lg:col-span-3">
        <TableShell title="Recent Tickets" count={tickets.length} columns={['Tx Hash', 'Commuter', 'Route', 'Mode', 'Fare']}>
          {tickets.slice(0, 12).map(t => (
            <tr key={t.hash} className="text-slate-300 transition hover:bg-white/[0.03]">
              <td className="px-5 py-3 font-mono text-xs text-cyan-300/80">{t.hash.slice(0, 12)}…</td>
              <td className="px-5 py-3 text-white">{t.name}</td>
              <td className="px-5 py-3 text-slate-400">{t.from} → {t.to}</td>
              <td className="px-5 py-3 text-slate-400">{t.mode}</td>
              <td className="px-5 py-3">₹{t.fare.toFixed(0)}</td>
            </tr>
          ))}
          {tickets.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">No tickets yet.</td></tr>}
        </TableShell>
      </div>
    </div>
  )
}

/* ---- Trustless Settlement Layer ---- */
function SettlementView({ tickets, onExport }) {
  const operators = useMemo(() => {
    const m = {}
    tickets.forEach(t => Object.entries(t.split).forEach(([op, amt]) => { m[op] = (m[op] || 0) + amt }))
    return Object.entries(m).sort((a, b) => b[1] - a[1])
  }, [tickets])
  const total = operators.reduce((s, [, v]) => s + v, 0)
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

  const exportLedger = () => {
    downloadCSV('transitos-settlement-ledger.csv', [
      ['Tx Hash', 'Timestamp', 'Commuter', 'From', 'To', 'Mode', 'Distance (km)', 'Fare', 'Settlement Split'],
      ...tickets.map(t => [t.hash, new Date(t.ts).toISOString(), t.name, t.from, t.to, t.mode, t.dist.toFixed(2), t.fare.toFixed(2), splitLabel(t.split)]),
    ])
    onExport('Settlement ledger exported as CSV')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Glass className="p-5">
          <h2 className="mb-1 text-sm font-semibold text-white">Trustless Settlement · Revenue Split</h2>
          <p className="mb-4 text-xs text-slate-500">Off-chain batch aggregation → Polygon L2 smart contract</p>
          <BarChart accent="from-emerald-400 to-teal-400"
            data={operators.map(([op, amt]) => ({ label: op, value: Number(amt.toFixed(0)), display: inr(amt) }))} />
        </Glass>
        <Glass className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Batch Summary</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
              <span className="text-sm text-slate-400">Settled Volume</span><span className="font-semibold text-white">{inr(total)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
              <span className="text-sm text-slate-400">Transactions batched</span><span className="font-semibold text-white">{tickets.length}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
              <span className="text-sm text-slate-400">Merkle root</span><span className="font-mono text-xs text-cyan-300">{tickets[0] ? txHash('batch' + tickets.length).slice(0, 18) + '…' : '—'}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3">
              <span className="text-sm text-emerald-200">Finality</span><span className="text-sm font-semibold text-emerald-300">Polygon L2 · confirmed</span>
            </div>
          </div>
        </Glass>
      </div>

      <div className="flex justify-end">
        <button onClick={exportLedger} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-400/10">
          <Icon.download className="h-4 w-4" /> Export Ledger CSV
        </button>
      </div>

      <TableShell title="Blockchain Settlement Ledger" count={tickets.length} columns={['Tx Hash', 'Commuter', 'Route', 'Mode', 'Dist', 'Fare', 'Split']}>
        {tickets.slice(0, 60).map(t => (
          <tr key={t.hash} className="text-slate-300 transition hover:bg-white/[0.03]">
            <td className="px-5 py-3 font-mono text-xs text-cyan-300/80">{t.hash.slice(0, 12)}…</td>
            <td className="px-5 py-3 text-white">{t.name}</td>
            <td className="px-5 py-3 text-slate-400">{t.from} → {t.to}</td>
            <td className="px-5 py-3 text-slate-400">{t.mode}</td>
            <td className="px-5 py-3">{t.dist.toFixed(1)} km</td>
            <td className="px-5 py-3">₹{t.fare.toFixed(0)}</td>
            <td className="px-5 py-3 text-[11px] text-slate-500">{splitLabel(t.split)}</td>
          </tr>
        ))}
        {tickets.length === 0 && <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500">Ledger empty.</td></tr>}
      </TableShell>
    </div>
  )
}
