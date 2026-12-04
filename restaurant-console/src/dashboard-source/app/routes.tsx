import { useEffect, useMemo, useRef, useState } from 'react'
import {
  createBrowserRouter,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router'

type NavItem = { label: string; path: string; icon: string }
type Reservation = {
  id: string; time: string; guest: string; party: number; table: string; status: string; source: string
  date?: string; duration?: string; phone?: string; email?: string; notes?: string; occasion?: string; deposit?: string
}
type Table = {
  id: string; x: number; y: number; seats: number; status: string; shape: string; section: string
  rotation?: number; width?: number; height?: number; floor?: string; mergedWith?: string[]; reservationId?: string
}

const sections: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [
    { label: 'Dashboard', path: '/', icon: 'D' }, { label: 'Live Service', path: '/live-service', icon: 'L' }, { label: 'Analytics', path: '/analytics', icon: 'A' },
  ]},
  { title: 'Reservations', items: [
    { label: 'Reservations', path: '/reservations', icon: 'R' }, { label: 'Floor Plan', path: '/floor-plan', icon: 'F' }, { label: 'Waitlist', path: '/waitlist', icon: 'W' }, { label: 'Walk-ins', path: '/walk-ins', icon: 'I' }, { label: 'Guest Book', path: '/guest-book', icon: 'G' }, { label: 'Booking Widget', path: '/booking-widget', icon: 'B' },
  ]},
  { title: 'AI Receptionist', items: [
    { label: 'AI Voice Agent', path: '/ai-voice', icon: 'V' }, { label: 'Website Chatbot', path: '/chatbot', icon: 'C' }, { label: 'Knowledge Base', path: '/knowledge-base', icon: 'K' }, { label: 'Conversations', path: '/conversations', icon: 'Q' },
  ]},
  { title: 'Customer Growth', items: [
    { label: 'Campaigns', path: '/campaigns', icon: 'C' }, { label: 'Marketing Automation', path: '/automation', icon: 'M' }, { label: 'Loyalty & Rewards', path: '/loyalty', icon: 'Y' }, { label: 'Reviews & Feedback', path: '/reviews', icon: 'R' },
  ]},
  { title: 'Restaurant Operations', items: [
    { label: 'Menu Management', path: '/menu', icon: 'M' }, { label: 'Tables & Sections', path: '/tables', icon: 'T' }, { label: 'Staff & Permissions', path: '/staff', icon: 'S' }, { label: 'Multi-Location', path: '/locations', icon: 'P' },
  ]},
  { title: 'Business', items: [
    { label: 'Reports', path: '/reports', icon: 'R' }, { label: 'Integrations', path: '/integrations', icon: 'I' }, { label: 'Settings', path: '/settings', icon: 'S' }, { label: 'Billing & Subscription', path: '/billing', icon: '$' },
  ]},
]

const initialReservations: Reservation[] = [
  { id: 'TP-1048', time: '5:30 PM', guest: 'Alex Morgan', party: 2, table: 'T12', status: 'Confirmed', source: 'Website' },
  { id: 'TP-1049', time: '6:00 PM', guest: 'Jamie Lee', party: 4, table: 'T08', status: 'Arrived', source: 'AI Voice' },
  { id: 'TP-1050', time: '6:15 PM', guest: 'Robert Smith', party: 3, table: 'T05', status: 'Confirmed', source: 'Google' },
  { id: 'TP-1051', time: '6:30 PM', guest: 'Nina Patel', party: 6, table: 'T14', status: 'Seated', source: 'Host' },
  { id: 'TP-1052', time: '7:00 PM', guest: 'Chris Wong', party: 4, table: 'T10', status: 'Pending', source: 'Chatbot' },
]

const initialTables: Table[] = [
  { id: 'T1', x: 8, y: 12, seats: 2, status: 'Available', shape: 'round', section: 'Main' },
  { id: 'T2', x: 28, y: 10, seats: 4, status: 'Seated', shape: 'square', section: 'Main' },
  { id: 'T3', x: 50, y: 13, seats: 4, status: 'Reserved', shape: 'square', section: 'Main' },
  { id: 'T4', x: 73, y: 10, seats: 6, status: 'Occupied', shape: 'rect', section: 'Main' },
  { id: 'T5', x: 13, y: 53, seats: 4, status: 'Cleaning', shape: 'square', section: 'Patio' },
  { id: 'T6', x: 40, y: 52, seats: 2, status: 'Available', shape: 'round', section: 'Patio' },
  { id: 'T7', x: 65, y: 54, seats: 6, status: 'Blocked', shape: 'booth', section: 'Patio' },
]

function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem(key) || '') } catch { return fallback }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)) }, [key, value])
  return [value, setValue] as const
}

function Icon({ children }: { children: string }) {
  return <span className="nav-icon" aria-hidden="true">{children}</span>
}

function Shell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(id)
  }, [toast])
  const search = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/guest-book?q=${encodeURIComponent(query)}`)
    setToast(`Searching for “${query}”`)
  }
  return <div className={`tp-shell ${collapsed ? 'collapsed' : ''}`}>
    <aside className={`tp-sidebar ${mobile ? 'mobile-open' : ''}`}>
      <div className="tp-brand"><span className="pilot-logo">T</span><strong>TablePilot <i>AI</i></strong><button onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar">‹</button></div>
      <button className="location-card"><span className="location-avatar">O</span><span><strong>The Olive Room</strong><small>San Francisco · Open</small></span><b>⌄</b></button>
      <nav>
        {sections.map(section => <div className="nav-section" key={section.title}><p>{section.title}</p>
          {section.items.map(item => <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setMobile(false)}><Icon>{item.icon}</Icon><span>{item.label}</span>{item.label === 'Waitlist' && <em>7</em>}</NavLink>)}
        </div>)}
      </nav>
      <div className="sidebar-user"><span>MC</span><div><strong>Maya Chen</strong><small>General Manager</small></div><b>•••</b></div>
    </aside>
    <div className="tp-main">
      <header className="tp-topbar">
        <button className="mobile-menu" onClick={() => setMobile(!mobile)}>☰</button>
        <form className="global-search" onSubmit={search}><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search guests, reservations, calls..." /><kbd>⌘ K</kbd></form>
        <div className="top-actions"><button aria-label="Help">?</button><button aria-label="Notifications">♧<i /></button><span className="demo-label">Demo workspace</span></div>
      </header>
      <Outlet context={{ notify: setToast }} />
    </div>
    {mobile && <div className="scrim" onClick={() => setMobile(false)} />}
    {toast && <div className="toast"><b>✓</b>{toast}</div>}
  </div>
}

function PageHead({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) {
  return <div className="page-head"><div><p className="crumb">THE OLIVE ROOM / {title.toUpperCase()}</p><h1>{title}</h1><p>{subtitle}</p></div><div className="page-actions"><button className="secondary">Export</button>{action && <button className="primary" onClick={onAction}>＋ {action}</button>}</div></div>
}

function Stat({ label, value, detail, tone = '' }: { label: string; value: string; detail: string; tone?: string }) {
  return <article className="stat"><div className={`stat-glyph ${tone}`}>↗</div><p>{label}</p><strong>{value}</strong><small>{detail}</small></article>
}

function MiniChart({ bars = false }: { bars?: boolean }) {
  return <div className={bars ? 'mini-bars' : 'mini-chart'} aria-label="Data visualization">
    {bars ? [36,52,42,70,88,64,79,95,67,45,30,56].map((x,i) => <i key={i} style={{height:`${x}%`}} />)
      : <svg viewBox="0 0 600 190" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2d7d64" stopOpacity=".22"/><stop offset="1" stopColor="#2d7d64" stopOpacity="0"/></linearGradient></defs><path className="area" d="M0 150 C60 130 70 145 120 100 S190 130 240 80 S320 90 360 55 S440 85 480 40 S550 55 600 20 L600 190 L0 190Z"/><path className="line" d="M0 150 C60 130 70 145 120 100 S190 130 240 80 S320 90 360 55 S440 85 480 40 S550 55 600 20"/></svg>}
  </div>
}

function Dashboard() {
  const navigate = useNavigate()
  return <main className="page">
    <PageHead title="Good afternoon, Maya" subtitle="Wednesday, May 22 · Here’s how your restaurant is performing today." />
    <div className="quick-actions"><button onClick={() => navigate('/reservations')}>＋ Create reservation</button><button onClick={() => navigate('/walk-ins')}>＋ Add walk-in</button><button onClick={() => navigate('/floor-plan')}>⌗ Manage floor plan</button><button onClick={() => navigate('/campaigns')}>↗ Create campaign</button></div>
    <section className="stats-grid">
      <Stat label="Today's reservations" value="86" detail="148 expected guests · +12%" tone="green"/><Stat label="Table occupancy" value="72%" detail="32 guests seated now" tone="blue"/><Stat label="Estimated revenue" value="$12.4k" detail="Estimate · 8.2% above avg." tone="gold"/><Stat label="AI reservations" value="24" detail="32 calls answered · 75% conv." tone="purple"/>
    </section>
    <div className="grid-2">
      <section className="card chart-card"><div className="card-head"><div><h2>Reservation trends</h2><p>Bookings over the last 7 days</p></div><select><option>This week</option><option>Last week</option></select></div><div className="chart-total"><strong>526</strong><span>↑ 8.4% vs last week</span></div><MiniChart/><div className="axis"><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span></div></section>
      <section className="card"><div className="card-head"><div><h2>Hourly occupancy</h2><p>Today's covers by time</p></div><b className="live">● LIVE</b></div><MiniChart bars/><div className="axis"><span>5PM</span><span>6PM</span><span>7PM</span><span>8PM</span><span>9PM</span></div></section>
    </div>
    <div className="grid-2 bottom-grid"><ReservationTable compact/><ActivityFeed/></div>
    <section className="stats-grid small-stats"><Stat label="Cancellation rate" value="3.2%" detail="↓ 0.8% this month"/><Stat label="Repeat customers" value="41%" detail="↑ 6% this quarter"/><Stat label="Campaign bookings" value="38" detail="$4,820 attributed"/><Stat label="Avg. guest rating" value="4.8" detail="127 reviews this month"/></section>
  </main>
}

function ReservationTable({ compact = false }: { compact?: boolean }) {
  const [reservations] = useStored('tp-reservations', initialReservations)
  return <section className="card table-card"><div className="card-head"><div><h2>{compact ? 'Upcoming reservations' : 'Reservation book'}</h2><p>Today's guest arrivals</p></div><button className="link-btn">View all →</button></div>
    <div className="data-list">{reservations.slice(0, compact ? 5 : 20).map(r => <div className="reservation-item" key={r.id}><time>{r.time}</time><span className="initials">{r.guest.split(' ').map(x=>x[0]).join('')}</span><div><strong>{r.guest}</strong><small>Party of {r.party} · {r.source}</small></div><span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span><b>{r.table}</b><button>•••</button></div>)}</div>
  </section>
}

function ActivityFeed() {
  const activities = [['New reservation','Chris Wong booked for 4 through AI Voice','3 min'],['5-star review','“Exceptional service and atmosphere.”','28 min'],['Guest milestone','Sofia Reyes completed her 20th visit','42 min'],['Campaign conversion','Tuesday Special generated a $186 booking','1 hr']]
  return <section className="card"><div className="card-head"><div><h2>Live activity</h2><p>Updates across your restaurant</p></div><b className="live">● LIVE</b></div><div className="activity-list">{activities.map((a,i)=><div key={a[0]}><span>{['R','★','V','$'][i]}</span><p><strong>{a[0]}</strong>{a[1]}<small>{a[2]} ago</small></p></div>)}</div></section>
}

function ReservationsPage() {
  const [reservations, setReservations] = useStored('tp-reservations', initialReservations)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Reservation | null>(null)
  const [view, setView] = useState('List')
  const [filter, setFilter] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [source, setSource] = useState('All sources')
  const [party, setParty] = useState('Any party')
  const [date, setDate] = useState('2025-05-22')
  const add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const table = String(data.get('table'))
    const time = String(data.get('time'))
    if (table !== 'Unassigned' && reservations.some(r => r.table === table && r.time === time && !['Cancelled','No-show'].includes(r.status))) {
      alert(`${table} already has a reservation at ${time}. Choose another table or time.`)
      return
    }
    setReservations([...reservations, {
      id:`TP-${1050+reservations.length}`, date:String(data.get('date')), time, guest:String(data.get('guest')),
      party:Number(data.get('party')), table, status:'Confirmed', source:'Host', duration:String(data.get('duration')),
      phone:String(data.get('phone')), email:String(data.get('email')), notes:String(data.get('notes')),
      occasion:String(data.get('occasion')), deposit:String(data.get('deposit')),
    }])
    setOpen(false)
  }
  const shown = reservations.filter(r =>
    (r.guest.toLowerCase().includes(filter.toLowerCase()) || r.id.toLowerCase().includes(filter.toLowerCase())) &&
    (status === 'All statuses' || r.status === status) &&
    (source === 'All sources' || r.source === source) &&
    (party === 'Any party' || (party === 'Large parties' ? r.party >= 6 : r.party === Number(party)))
  )
  const saveSelected = (next: Reservation) => {
    setReservations(reservations.map(r => r.id === next.id ? next : r))
    setSelected(next)
  }
  return <main className="page reservation-page"><PageHead title="Reservations" subtitle="A complete service book for bookings, guest context, and table pacing." action="New reservation" onAction={()=>setOpen(true)}/>
    <section className="service-strip card">
      <div className="date-control"><button>‹</button><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><button>›</button><button className="today-btn">Today</button></div>
      <div><span>Reservations</span><strong>{reservations.length}</strong></div><div><span>Covers</span><strong>{reservations.reduce((n,r)=>n+r.party,0)}</strong></div><div><span>Seated</span><strong>{reservations.filter(r=>r.status==='Seated').reduce((n,r)=>n+r.party,0)}</strong></div><div><span>Available seats</span><strong>44</strong></div><div><span>Avg. turn</span><strong>1h 42m</strong></div>
    </section>
    <div className="reservation-toolbar">
      <div className="view-tabs">{['List','Timeline','Week','Calendar'].map(x=><button className={view===x?'active':''} onClick={()=>setView(x)} key={x}>{x}</button>)}</div>
      <input placeholder="Search guest, phone, or ID..." value={filter} onChange={e=>setFilter(e.target.value)}/>
      <select value={status} onChange={e=>setStatus(e.target.value)}>{['All statuses','Pending','Confirmed','Arrived','Seated','Completed','Cancelled','No-show'].map(x=><option key={x}>{x}</option>)}</select>
      <select value={source} onChange={e=>setSource(e.target.value)}>{['All sources','Website','AI Voice','Google','Host','Chatbot'].map(x=><option key={x}>{x}</option>)}</select>
      <select value={party} onChange={e=>setParty(e.target.value)}>{['Any party','2','3','4','Large parties'].map(x=><option key={x}>{x}</option>)}</select>
    </div>
    <div className="service-alerts"><span><b>3</b> unassigned reservations</span><span><b>2</b> birthdays tonight</span><span><b>1</b> deposit due</span></div>
    {view === 'Timeline' ? <Timeline reservations={shown}/> : view === 'Calendar' || view === 'Week' ? <CalendarView/> : <section className="card table-card full"><div className="reservation-header"><span>TIME</span><span>GUEST</span><span>PARTY</span><span>TABLE</span><span>SOURCE</span><span>STATUS</span><span /></div>{shown.map(r=><button className="reservation-grid reservation-clickable" key={r.id} onClick={()=>setSelected(r)}><time>{r.time}<small>{r.id}</small></time><div><strong>{r.guest}</strong><small>{r.occasion || (r.party >= 6 ? 'Large party' : 'Returning guest')}</small></div><span>{r.party} guests</span><b>{r.table}</b><span>{r.source}</span><span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span><i>›</i></button>)}</section>}
    {open && <Modal title="Create reservation" close={()=>setOpen(false)}><form className="form-grid reservation-form" onSubmit={add}><label>Guest name<input name="guest" required placeholder="Full name"/></label><label>Phone<input name="phone" required placeholder="+1 415 555 0100"/></label><label>Email<input name="email" type="email" placeholder="guest@example.com"/></label><label>Party size<input name="party" required type="number" min="1" max="30" defaultValue="2"/></label><label>Date<input name="date" required type="date" defaultValue={date}/></label><label>Time<input name="time" required type="time" defaultValue="19:00"/></label><label>Dining duration<select name="duration"><option>1h 30m</option><option>1h 45m</option><option>2h</option><option>2h 30m</option></select></label><label>Table assignment<select name="table"><option>Unassigned</option>{Array.from({length:16},(_,i)=><option key={i}>T{i+1}</option>)}</select></label><label>Occasion<select name="occasion"><option>None</option><option>Birthday</option><option>Anniversary</option><option>Business dinner</option><option>Date night</option></select></label><label>Deposit<select name="deposit"><option>Not required</option><option>$25 paid</option><option>$50 due</option></select></label><label className="wide">Guest notes & dietary preferences<textarea name="notes" placeholder="Allergies, preferences, accessibility, special requests..."/></label><div className="modal-actions wide"><button type="button" className="secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="primary">Create reservation</button></div></form></Modal>}
    {selected && <ReservationDrawer reservation={selected} save={saveSelected} remove={()=>{if(confirm(`Cancel ${selected.guest}'s reservation?`)){setReservations(reservations.map(r=>r.id===selected.id?{...r,status:'Cancelled'}:r));setSelected(null)}}} close={()=>setSelected(null)}/>}
  </main>
}

function ReservationDrawer({reservation,save,remove,close}:{reservation:Reservation;save:(r:Reservation)=>void;remove:()=>void;close:()=>void}) {
  const [editing,setEditing]=useState(false)
  const [draft,setDraft]=useState(reservation)
  const statuses=['Pending','Confirmed','Arrived','Seated','Completed','Cancelled','No-show']
  return <Drawer close={close}><div className="reservation-drawer">
    <div className="reservation-drawer-head"><span className="guest-avatar">{reservation.guest.split(' ').map(x=>x[0]).join('')}</span><div><p>{reservation.id}</p><h2>{reservation.guest}</h2><small>{reservation.phone || '+1 415 555 0198'} · {reservation.email || 'guest@example.com'}</small></div></div>
    <div className="status-rail">{statuses.map(x=><button key={x} className={reservation.status===x?'active':''} onClick={()=>save({...reservation,status:x})}>{x}</button>)}</div>
    <section className="booking-summary"><div><small>DATE</small><strong>{reservation.date || 'Wed, May 22'}</strong></div><div><small>TIME</small><strong>{reservation.time}</strong></div><div><small>PARTY</small><strong>{reservation.party} guests</strong></div><div><small>TABLE</small><strong>{reservation.table}</strong></div></section>
    <div className="drawer-actions"><button onClick={()=>save({...reservation,status:'Arrived'})}>Mark arrived</button><button className="primary" onClick={()=>save({...reservation,status:'Seated'})}>Seat party</button><button onClick={()=>setEditing(!editing)}>Edit booking</button></div>
    {editing && <div className="drawer-edit"><label>Time<input type="time" value={draft.time.includes(' ') ? '19:00' : draft.time} onChange={e=>setDraft({...draft,time:e.target.value})}/></label><label>Party<input type="number" value={draft.party} onChange={e=>setDraft({...draft,party:+e.target.value})}/></label><label>Table<select value={draft.table} onChange={e=>setDraft({...draft,table:e.target.value})}><option>Unassigned</option>{Array.from({length:16},(_,i)=><option key={i}>T{i+1}</option>)}</select></label><label>Duration<select value={draft.duration || '1h 45m'} onChange={e=>setDraft({...draft,duration:e.target.value})}><option>1h 30m</option><option>1h 45m</option><option>2h</option></select></label><button className="primary" onClick={()=>{save(draft);setEditing(false)}}>Save changes</button></div>}
    <h3>Guest intelligence</h3><div className="guest-intel"><span>VIP</span><span>12 visits</span><span>$2,840 lifetime</span><p>Prefers a quiet table · Usually orders wine · Last visit 18 days ago</p></div>
    <h3>Visit details</h3><dl className="detail-list"><div><dt>Occasion</dt><dd>{reservation.occasion || 'None'}</dd></div><div><dt>Source</dt><dd>{reservation.source}</dd></div><div><dt>Duration</dt><dd>{reservation.duration || '1h 45m'}</dd></div><div><dt>Deposit</dt><dd>{reservation.deposit || 'Not required'}</dd></div></dl>
    <h3>Notes & requests</h3><textarea className="drawer-notes" value={reservation.notes || 'Window table requested. Shellfish allergy.'} onChange={e=>save({...reservation,notes:e.target.value})}/>
    <h3>Reservation history</h3><div className="reservation-log"><p><b>Confirmed by AI Voice</b><small>Today, 10:42 AM · Olivia AI</small></p><p><b>Confirmation SMS delivered</b><small>Today, 10:43 AM</small></p><p><b>Guest profile matched</b><small>12 previous visits found</small></p></div>
    <button className="cancel-reservation" onClick={remove}>Cancel reservation</button>
  </div></Drawer>
}

function Timeline({ reservations }: { reservations: Reservation[] }) {
  return <section className="card timeline"><div className="time-ruler">{['5 PM','6 PM','7 PM','8 PM','9 PM','10 PM'].map(x=><span key={x}>{x}</span>)}</div>{['Main Dining','Patio','Bar','Private Room'].map((section,i)=><div className="timeline-row" key={section}><b>{section}</b><div>{reservations.slice(i,i+3).map((r,j)=><button key={r.id} style={{left:`${j*25+5}%`,width:`${18+r.party}%`}}><strong>{r.guest}</strong><small>{r.party} guests · {r.table}</small></button>)}</div></div>)}</section>
}

function CalendarView() {
  return <section className="card calendar"><div className="calendar-head"><button>←</button><h2>May 2025</h2><button>→</button></div><div className="weekdays">{['MON','TUE','WED','THU','FRI','SAT','SUN'].map(x=><b key={x}>{x}</b>)}</div><div className="calendar-grid">{Array.from({length:35},(_,i)=><button className={i===23?'today':''} key={i}><span>{i<3?28+i:i-2}</span>{i>2&&i<31&&<><i>{42+(i*7)%81} covers</i><em style={{width:`${30+(i*11)%65}%`}}/></>}</button>)}</div></section>
}

function FloorPlan() {
  const [tables, setTables] = useStored('tp-tables', initialTables)
  const [reservations, setReservations] = useStored('tp-reservations', initialReservations)
  const [selected, setSelected] = useState<string[]>([])
  const [zoom, setZoom] = useState(100)
  const [floor, setFloor] = useState('Main Floor')
  const [mode, setMode] = useState<'Service'|'Edit'>('Service')
  const [statusFilter,setStatusFilter]=useState('All')
  const [history,setHistory]=useState<Table[][]>([])
  const [future,setFuture]=useState<Table[][]>([])
  const drag = useRef<{ id:string; dx:number; dy:number } | null>(null)
  const active = tables.find(t=>selected[0]===t.id)
  const visibleTables=tables.filter(t=>(t.floor||'Main Floor')===floor && (statusFilter==='All'||t.status===statusFilter))
  const commit=(next:Table[])=>{setHistory([...history,tables]);setFuture([]);setTables(next)}
  const undo=()=>{const previous=history.at(-1);if(!previous)return;setFuture([tables,...future]);setTables(previous);setHistory(history.slice(0,-1))}
  const redo=()=>{const next=future[0];if(!next)return;setHistory([...history,tables]);setTables(next);setFuture(future.slice(1))}
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    setTables(tables.map(t=>t.id===drag.current?.id ? {...t,x:Math.max(0,Math.min(88,(e.clientX-rect.left-drag.current.dx)/rect.width*100)),y:Math.max(0,Math.min(82,(e.clientY-rect.top-drag.current.dy)/rect.height*100))}:t))
  }
  const addTable = (shape='round') => commit([...tables,{id:`T${Math.max(0,...tables.map(t=>Number(t.id.replace(/\D/g,''))||0))+1}`,x:35,y:35,seats:4,status:'Available',shape,section:'Main',floor,width:70,height:70,rotation:0}])
  const update = (patch: Partial<Table>) => active && commit(tables.map(t=>selected.includes(t.id)?{...t,...patch}:t))
  const align=(axis:'x'|'y')=>{if(selected.length<2)return;const chosen=tables.filter(t=>selected.includes(t.id));const value=chosen.reduce((n,t)=>n+t[axis],0)/chosen.length;commit(tables.map(t=>selected.includes(t.id)?{...t,[axis]:value}:t))}
  const distribute=()=>{const chosen=tables.filter(t=>selected.includes(t.id)).sort((a,b)=>a.x-b.x);if(chosen.length<3)return;const gap=(chosen.at(-1)!.x-chosen[0].x)/(chosen.length-1);commit(tables.map(t=>{const i=chosen.findIndex(x=>x.id===t.id);return i<0?t:{...t,x:chosen[0].x+gap*i}}))}
  const duplicate=()=>{const copies=tables.filter(t=>selected.includes(t.id)).map((t,i)=>({...t,id:`T${tables.length+i+1}`,x:t.x+4,y:t.y+4,mergedWith:undefined,reservationId:undefined,status:'Available'}));commit([...tables,...copies]);setSelected(copies.map(t=>t.id))}
  const combine=()=>{if(selected.length<2)return;const chosen=tables.filter(t=>selected.includes(t.id));const leader=chosen[0];const ids=chosen.slice(1).map(t=>t.id);commit(tables.map(t=>t.id===leader.id?{...t,seats:chosen.reduce((n,x)=>n+x.seats,0),mergedWith:ids,width:Math.max(110,t.width||70)}:ids.includes(t.id)?{...t,status:'Blocked'}:t))}
  const split=()=>{if(!active?.mergedWith)return;const ids=active.mergedWith;const own=Math.max(2,active.seats-ids.reduce((n,id)=>n+(tables.find(t=>t.id===id)?.seats||0),0));commit(tables.map(t=>t.id===active.id?{...t,seats:own,mergedWith:undefined,width:70}:ids.includes(t.id)?{...t,status:'Available'}:t))}
  const assignReservation=(reservationId:string,tableId:string)=>{const r=reservations.find(x=>x.id===reservationId);const table=tables.find(t=>t.id===tableId);if(!r||!table||!['Available','Reserved'].includes(table.status)||table.seats<r.party){alert('This table is unavailable or too small for the party.');return}commit(tables.map(t=>t.id===tableId?{...t,status:'Reserved',reservationId}:t));setReservations(reservations.map(x=>x.id===reservationId?{...x,table:tableId}:x))}
  return <main className="page floor-page"><PageHead title="Floor Plan" subtitle="Live service · Drag, configure, and monitor every table." action="Add table" onAction={addTable}/>
    <div className="floor-commandbar"><div className="mode-tabs"><button className={mode==='Service'?'active':''} onClick={()=>setMode('Service')}>Live service</button><button className={mode==='Edit'?'active':''} onClick={()=>setMode('Edit')}>Edit layout</button></div><button onClick={undo} disabled={!history.length}>↶ Undo</button><button onClick={redo} disabled={!future.length}>↷ Redo</button><i/><button onClick={()=>align('x')} disabled={selected.length<2}>Align vertical</button><button onClick={()=>align('y')} disabled={selected.length<2}>Align horizontal</button><button onClick={distribute} disabled={selected.length<3}>Distribute</button><button onClick={duplicate} disabled={!selected.length}>Duplicate</button><button onClick={combine} disabled={selected.length<2}>Combine</button></div>
    <div className="floor-toolbar"><div className="floor-tabs">{['Main Floor','Garden Patio','Private Dining'].map(x=><button className={floor===x?'active':''} onClick={()=>{setFloor(x);setSelected([])}} key={x}>{x}</button>)}<button onClick={()=>setFloor('Private Dining')}>＋</button></div><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>{['All','Available','Reserved','Seated','Occupied','Cleaning','Blocked'].map(x=><option key={x}>{x} {x==='All'?'tables':''}</option>)}</select><span className="floor-summary"><b>{tables.filter(t=>t.status==='Available').length}</b> available · <b>{tables.filter(t=>['Seated','Occupied'].includes(t.status)).length}</b> in service</span><div><button onClick={()=>setZoom(Math.max(60,zoom-10))}>−</button><b>{zoom}%</b><button onClick={()=>setZoom(Math.min(140,zoom+10))}>＋</button><button onClick={()=>setZoom(100)}>Fit</button></div></div>
    <div className="floor-layout enhanced"><aside className="floor-palette">{mode==='Edit'?<><h3>Floor objects</h3><button onClick={()=>addTable('round')}><i className="shape round"/>Round table</button><button onClick={()=>addTable('square')}><i className="shape square"/>Square table</button><button onClick={()=>addTable('rect')}><i className="shape square"/>Rectangle</button><button onClick={()=>addTable('booth')}><i className="shape booth"/>Booth</button><hr/><button>▰ Wall</button><button>⇥ Door</button><button>▥ Window</button><button>BAR Bar</button><button>Aa Label</button><small>Shift-click to select multiple tables. Layout changes save automatically.</small></>:<><h3>Arriving soon</h3><p className="queue-hint">Drag a reservation onto a suggested table.</p>{reservations.filter(r=>['Confirmed','Arrived','Pending'].includes(r.status)).slice(0,6).map(r=><div className="reservation-queue" draggable onDragStart={e=>e.dataTransfer.setData('reservation',r.id)} key={r.id}><time>{r.time}</time><div><strong>{r.guest}</strong><small>{r.party} guests · {r.table}</small></div><span className={r.status.toLowerCase()}>{r.status[0]}</span></div>)}</>}</aside>
      <div className="floor-canvas-wrap"><div className="floor-canvas" style={{transform:`scale(${zoom/100})`}} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerLeave={()=>drag.current=null}>
        <span className="floor-label">MAIN DINING</span><div className="bar-object">BAR · 8 SEATS</div><div className="wall-object"/>
        {visibleTables.map(t=>{const booking=reservations.find(r=>r.id===t.reservationId);return <button key={t.id} className={`floor-table ${t.shape} ${t.status.toLowerCase()} ${selected.includes(t.id)?'selected':''} ${t.mergedWith?'merged':''}`} style={{left:`${t.x}%`,top:`${t.y}%`,width:t.width||undefined,height:t.height||undefined,transform:`rotate(${t.rotation||0}deg)`}} onDragOver={e=>e.preventDefault()} onDrop={e=>assignReservation(e.dataTransfer.getData('reservation'),t.id)} onClick={e=>setSelected(e.shiftKey?Array.from(new Set([...selected,t.id])):[t.id])} onPointerDown={e=>{e.preventDefault();setSelected(e.shiftKey?Array.from(new Set([...selected,t.id])):[t.id]);setHistory(current=>[...current,tables]);setFuture([]);const rect=e.currentTarget.getBoundingClientRect();drag.current={id:t.id,dx:e.clientX-rect.left,dy:e.clientY-rect.top};e.currentTarget.setPointerCapture(e.pointerId)}}><strong>{t.id}{t.mergedWith&&` + ${t.mergedWith.join(' + ')}`}</strong><small>{t.seats} seats</small>{booking&&<em>{booking.guest.split(' ')[0]} · {booking.time}</em>}{t.status==='Occupied'&&<i>1h 36m</i>}</button>})}
      </div></div>
      <aside className="table-inspector">{active ? <><div className="inspector-head"><span className={`status-dot ${active.status.toLowerCase()}`}/><div><h3>{selected.length>1?`${selected.length} tables selected`:active.id}</h3><p>{active.section} · {active.status}</p></div><button onClick={()=>setSelected([])}>×</button></div>{mode==='Edit'?<><div className="inspector-grid"><label>Capacity<input type="number" min="1" value={active.seats} onChange={e=>update({seats:+e.target.value})}/></label><label>Section<select value={active.section} onChange={e=>update({section:e.target.value})}><option>Main</option><option>Patio</option><option>Bar</option><option>Private</option></select></label><label>Width<input type="number" min="50" max="180" value={active.width||70} onChange={e=>update({width:+e.target.value})}/></label><label>Height<input type="number" min="45" max="140" value={active.height||70} onChange={e=>update({height:+e.target.value})}/></label><label>Rotation<input type="range" min="0" max="315" step="45" value={active.rotation||0} onChange={e=>update({rotation:+e.target.value})}/><small>{active.rotation||0}°</small></label><label>Shape<select value={active.shape} onChange={e=>update({shape:e.target.value})}><option value="round">Round</option><option value="square">Square</option><option value="rect">Rectangle</option><option value="booth">Booth</option></select></label></div><div className="inspector-actions"><button onClick={duplicate}>Duplicate</button>{active.mergedWith?<button onClick={split}>Split combination</button>:<button onClick={combine} disabled={selected.length<2}>Combine selected</button>}<button className="danger" onClick={()=>{commit(tables.filter(t=>!selected.includes(t.id)));setSelected([])}}>Delete selected</button></div></>:<><label>Status<select value={active.status} onChange={e=>update({status:e.target.value})}>{['Available','Reserved','Seated','Occupied','Cleaning','Blocked'].map(x=><option key={x}>{x}</option>)}</select></label>{reservations.find(r=>r.id===active.reservationId) ? <div className="current-guest"><small>CURRENT / NEXT GUEST</small><strong>{reservations.find(r=>r.id===active.reservationId)?.guest} · {reservations.find(r=>r.id===active.reservationId)?.party} guests</strong><p>{reservations.find(r=>r.id===active.reservationId)?.time} · {reservations.find(r=>r.id===active.reservationId)?.occasion||'Returning guest'}</p><span>VIP</span> <span>Special request</span></div>:<div className="table-availability"><b>Available now</b><p>Best fit for parties up to {active.seats}. Next turn: 8:15 PM</p></div>}<div className="suggestion"><small>AUTOMATIC SUGGESTION</small><b>Best fit: {reservations.find(r=>r.table==='Unassigned'&&r.party<=active.seats)?.guest||'No matching parties'}</b><p>Based on capacity, section, and dining duration.</p></div><div className="inspector-actions"><button onClick={()=>update({status:'Seated'})} className="primary">Seat guests</button><button onClick={()=>update({status:'Cleaning'})}>Mark needs cleaning</button><button onClick={()=>update({status:'Available',reservationId:undefined})}>Clear & make available</button></div></>}</>:<div className="empty-inspector"><b>⌖</b><h3>Select a table</h3><p>View live guest details or switch to Edit layout for table controls.</p></div>}</aside>
    </div>
  </main>
}

const pageData: Record<string,{title:string;subtitle:string;stats:string[][];columns:string[];rows:string[][];action:string}> = {
  '/live-service': { title:'Live Service',subtitle:'Real-time arrivals, wait times, and table turnover.',stats:[['Guests seated','32'],['Waiting','7'],['Arriving in 30m','18'],['Avg. turn time','1h 42m']],columns:['Guest','Party','Arrival','Status'],rows:[['Jamie Lee','4','6:00 PM','Arrived'],['Nina Patel','6','6:30 PM','Seated'],['Chris Wong','4','7:00 PM','Confirmed']],action:'Add walk-in' },
  '/waitlist': { title:'Waitlist',subtitle:'Keep guests informed and convert demand into seated covers.',stats:[['Waiting now','7'],['Avg. wait','18 min'],['Notified','3'],['Seated today','26']],columns:['Guest','Party','Quoted','Preference'],rows:[['Amelia Hart','2','12 min','Bar'],['Daniel Cho','5','25 min','Main dining'],['Mia Lopez','3','18 min','Patio']],action:'Add to waitlist' },
  '/walk-ins': { title:'Walk-ins',subtitle:'Capture and seat spontaneous guests.',stats:[['Today','18'],['Seated','14'],['Waiting','4'],['Avg. spend','$86']],columns:['Guest','Party','Arrival','Table'],rows:[['Sam Rivera','2','6:14 PM','T3'],['Liam Brooks','4','6:22 PM','Waiting'],['Ava Young','3','6:41 PM','T9']],action:'Add walk-in' },
  '/knowledge-base': { title:'Knowledge Base',subtitle:'Trusted answers used by your AI voice and chat agents.',stats:[['Articles','42'],['Coverage','94%'],['Questions answered','1,284'],['Needs review','3']],columns:['Article','Category','Updated','Status'],rows:[['Opening hours & holidays','Operations','Today','Published'],['Menu and allergens','Menu','2 days ago','Published'],['Private events policy','Policies','May 12','Review']],action:'New article' },
  '/conversations': { title:'Conversations',subtitle:'Review AI voice and chatbot interactions.',stats:[['Today','64'],['Resolved by AI','89%'],['Escalated','7'],['CSAT','4.7']],columns:['Guest','Channel','Topic','Outcome'],rows:[['Emma Davis','Voice','Reservation','Booked'],['Noah Wilson','Chat','Allergens','Resolved'],['Olivia Martin','Voice','Private event','Transferred']],action:'Start demo' },
  '/loyalty': { title:'Loyalty & Rewards',subtitle:'Turn memorable visits into lasting relationships.',stats:[['Members','2,841'],['Active this month','1,204'],['Rewards redeemed','186'],['Referral revenue','$8.4k']],columns:['Program','Members','Reward','Status'],rows:[['Olive Circle','1,840','1 point / $1','Active'],['VIP Table','184','Priority booking','Active'],['Birthday Club','817','Complimentary dessert','Active']],action:'Create reward' },
  '/reviews': { title:'Reviews & Feedback',subtitle:'Monitor guest sentiment and respond with care.',stats:[['Average rating','4.8'],['New this month','127'],['Response rate','96%'],['NPS','72']],columns:['Guest','Rating','Source','Sentiment'],rows:[['Sophia King','5 stars','Google','Positive'],['Ethan Hall','4 stars','Direct','Positive'],['Isla Green','3 stars','OpenTable','Follow up']],action:'Request feedback' },
  '/menu': { title:'Menu Management',subtitle:'Keep dishes, pricing, and dietary details accurate everywhere.',stats:[['Active items','84'],['Categories','9'],['Out of stock','3'],['AI coverage','100%']],columns:['Item','Category','Price','Status'],rows:[['Truffle Tagliatelle','Pasta','$29','Available'],['Branzino','Mains','$38','Available'],['Olive Oil Cake','Dessert','$14','Low stock']],action:'Add menu item' },
  '/tables': { title:'Tables & Sections',subtitle:'Configure seating capacity, sections, and service rules.',stats:[['Tables','28'],['Total seats','96'],['Sections','4'],['Combinations','12']],columns:['Section','Tables','Seats','Manager'],rows:[['Main Dining','14','52','Maya Chen'],['Garden Patio','8','28','Leo Grant'],['Private Room','4','12','Amelia Ross']],action:'Add section' },
  '/staff': { title:'Staff & Permissions',subtitle:'Manage team access with role-based permissions.',stats:[['Team members','24'],['On shift','11'],['Managers','4'],['Invites pending','2']],columns:['Team member','Role','Location','Status'],rows:[['Maya Chen','Owner','All locations','Active'],['Leo Grant','Host','Olive Room','Active'],['Amelia Ross','Marketing Manager','All locations','Active']],action:'Invite member' },
  '/locations': { title:'Multi-Location Management',subtitle:'Operate every restaurant from one shared workspace.',stats:[['Locations','4'],['Group covers today','486'],['Group revenue','$42.8k'],['Shared guests','18.2k']],columns:['Location','City','Covers today','Status'],rows:[['The Olive Room','San Francisco','148','Open'],['Olive & Vine','Oakland','124','Open'],['The Terrace','San Jose','96','Opening soon']],action:'Add location' },
  '/reports': { title:'Reports',subtitle:'Scheduled, exportable reporting across operations and growth.',stats:[['Saved reports','18'],['Scheduled','6'],['Exports this month','42'],['Data freshness','Live']],columns:['Report','Frequency','Last run','Status'],rows:[['Weekly performance','Every Monday','May 20','Delivered'],['Guest retention','Monthly','May 1','Delivered'],['Campaign attribution','On demand','May 21','Ready']],action:'Create report' },
  '/settings': { title:'Settings',subtitle:'Restaurant profile, booking rules, policies, and privacy.',stats:[['Profile completion','96%'],['Booking channels','4'],['Notification rules','12'],['Audit events','284']],columns:['Setting','Value','Scope','Status'],rows:[['Dining duration','1h 45m','Olive Room','Active'],['Cancellation window','24 hours','All locations','Active'],['Marketing consent','Explicit opt-in','Group','Enforced']],action:'Save changes' },
  '/billing': { title:'Billing & Subscription',subtitle:'Manage your TablePilot plan, invoices, and usage.',stats:[['Current plan','Scale'],['Monthly total','$549'],['AI minutes used','1,842'],['Next invoice','Jun 1']],columns:['Invoice','Period','Amount','Status'],rows:[['INV-2025-05','May 2025','$549','Paid'],['INV-2025-04','April 2025','$512','Paid'],['INV-2025-03','March 2025','$498','Paid']],action:'Manage plan' },
}

function StandardPage({ data }: { data: typeof pageData[string] }) {
  const [open,setOpen]=useState(false)
  const [filter,setFilter]=useState('')
  const rows=data.rows.filter(r=>r.join(' ').toLowerCase().includes(filter.toLowerCase()))
  return <main className="page"><PageHead title={data.title} subtitle={data.subtitle} action={data.action} onAction={()=>setOpen(true)}/><section className="stats-grid">{data.stats.map((s,i)=><Stat key={s[0]} label={s[0]} value={s[1]} detail={i%2?'Updated live':'Across all locations'}/>)}</section><div className="toolbar"><input placeholder={`Search ${data.title.toLowerCase()}...`} value={filter} onChange={e=>setFilter(e.target.value)}/><select><option>All locations</option><option>The Olive Room</option></select><button className="secondary">Filters</button></div><section className="card record-table"><div className="record-row header">{data.columns.map(c=><span key={c}>{c}</span>)}<span/></div>{rows.map((r,i)=><div className="record-row" key={i}>{r.map((x,j)=><span key={j} className={j===r.length-1?'badge confirmed':''}>{x}</span>)}<button>•••</button></div>)}</section>{open&&<Modal title={data.action} close={()=>setOpen(false)}><div className="empty-modal"><span>✓</span><h3>Ready to configure</h3><p>This frontend workflow saves demo changes in your browser. Connect a provider before activating external actions.</p><button className="primary" onClick={()=>setOpen(false)}>Continue</button></div></Modal>}</main>
}

function GuestBook() {
  const guests=[['Sofia Reyes','VIP · Regular','24 visits','$4,820','2 days ago'],['James Wilson','Wine lover','16 visits','$3,240','1 week ago'],['Priya Shah','Vegetarian · Birthday','12 visits','$2,180','Yesterday'],['Marcus Chen','New guest','1 visit','$186','Today'],['Avery Stone','Inactive 60d','8 visits','$1,460','68 days ago']]
  const [selected,setSelected]=useState<string[]|null>(null)
  const q=new URLSearchParams(useLocation().search).get('q')||''
  const [filter,setFilter]=useState(q)
  return <main className="page"><PageHead title="Guest Book" subtitle="Know every guest and personalize every visit." action="Add guest" onAction={()=>setSelected(['New guest','','0 visits','$0','Never'])}/><section className="stats-grid"><Stat label="Total guests" value="18,429" detail="+342 this month"/><Stat label="Repeat guests" value="41%" detail="+6% this quarter"/><Stat label="VIP guests" value="284" detail="18 visiting this week"/><Stat label="Avg. lifetime value" value="$684" detail="Estimated from linked data"/></section><div className="segment-chips">{['All guests','VIP','Frequent visitors','New customers','Inactive 30d','Birthdays'].map(x=><button key={x}>{x}</button>)}</div><div className="toolbar"><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search name, phone, email, or tag..."/><button className="secondary">Advanced filters</button></div><section className="card guest-grid">{guests.filter(g=>g.join(' ').toLowerCase().includes(filter.toLowerCase())).map((g,i)=><button onClick={()=>setSelected(g)} key={g[0]}><span className="guest-avatar">{g[0].split(' ').map(x=>x[0]).join('')}</span><div><strong>{g[0]}</strong><small>{g[1]}</small></div><span>{g[2]}<small>Total visits</small></span><span>{g[3]}<small>Lifetime spend</small></span><span>{g[4]}<small>Last visit</small></span><b>›</b></button>)}</section>{selected&&<Drawer close={()=>setSelected(null)}><div className="profile-hero"><span>{selected[0].split(' ').map(x=>x[0]).join('')}</span><h2>{selected[0]}</h2><p>sofia@example.com · +1 415 555 0198</p><div><i>VIP</i><i>Regular</i><i>Wine lover</i></div></div><div className="profile-stats"><b>{selected[2]}<small>Total visits</small></b><b>{selected[3]}<small>Lifetime spend</small></b><b>4.9<small>Avg. rating</small></b></div><h3>Guest preferences</h3><p className="note">Prefers a quiet window table. Celebrating anniversary in September. Allergic to shellfish.</p><h3>Recent reservations</h3>{['May 20 · Dinner for 2 · Completed','Apr 12 · Dinner for 4 · Completed','Mar 28 · Lunch for 2 · Completed'].map(x=><div className="history" key={x}>{x}<span>›</span></div>)}</Drawer>}</main>
}

function Analytics() {
  return <main className="page"><PageHead title="Analytics" subtitle="Performance intelligence across reservations, guests, AI, and growth."/><div className="filter-strip"><button>Last 30 days⌄</button><button>All locations⌄</button><button>Compare: Previous period⌄</button><button className="secondary">Download CSV</button></div><section className="stats-grid"><Stat label="Reservation volume" value="2,482" detail="↑ 12.8% vs previous"/><Stat label="Estimated revenue" value="$184.2k" detail="Estimate · ↑ 9.4%"/><Stat label="Repeat guest rate" value="41.2%" detail="↑ 3.1 points"/><Stat label="Table utilization" value="74.8%" detail="↑ 6.2 points"/></section><div className="grid-2"><section className="card chart-card"><div className="card-head"><div><h2>Reservations & estimated revenue</h2><p>Daily performance over time</p></div></div><MiniChart/><div className="axis"><span>Apr 22</span><span>Apr 29</span><span>May 6</span><span>May 13</span><span>May 20</span></div></section><section className="card"><div className="card-head"><div><h2>Booking sources</h2><p>Share of completed bookings</p></div></div><div className="donut-wrap"><div className="donut"/><div>{[['Website','38%'],['AI Voice','24%'],['Google','18%'],['Chatbot','12%'],['Other','8%']].map(x=><p key={x[0]}><i/>{x[0]}<b>{x[1]}</b></p>)}</div></div></section><section className="card"><div className="card-head"><div><h2>Party-size distribution</h2><p>Completed reservations</p></div></div><MiniChart bars/></section><section className="card"><div className="card-head"><div><h2>AI performance</h2><p>Voice and chatbot outcomes</p></div></div><div className="metric-lines"><p>Calls answered <b>642</b><i style={{width:'88%'}}/></p><p>Booking conversion <b>34.6%</b><i style={{width:'67%'}}/></p><p>Resolved without staff <b>89.2%</b><i style={{width:'89%'}}/></p></div></section></div></main>
}

function VoiceAgent() {
  const [enabled,setEnabled]=useState(true)
  const [call,setCall]=useState(false)
  return <main className="page"><PageHead title="AI Voice Agent" subtitle="A natural, always-on receptionist for your restaurant." action="Simulate call" onAction={()=>setCall(true)}/><div className="provider-note"><b>Demo mode</b> Voice calling requires a connected telephony provider. This simulation does not place real calls.</div><section className="agent-hero card"><div className="agent-orb">AI<i/></div><div><span className="badge confirmed">{enabled?'Active':'Paused'}</span><h2>Olivia · Restaurant Concierge</h2><p>Warm, professional voice · English & Spanish</p><strong>+1 (415) 555-0142</strong></div><label className="switch"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/><i/></label></section><section className="stats-grid"><Stat label="Calls answered" value="642" detail="Last 30 days"/><Stat label="Reservations created" value="218" detail="34% conversion rate"/><Stat label="Avg. call duration" value="2m 14s" detail="↓ 8 seconds"/><Stat label="Human handoffs" value="7.2%" detail="46 calls transferred"/></section><div className="grid-2"><section className="card table-card"><div className="card-head"><div><h2>Recent calls</h2><p>Transcripts, outcomes, and bookings</p></div></div>{[['Emma Davis','2m 34s','Reservation created'],['Noah Wilson','1m 18s','Question answered'],['Olivia Martin','4m 02s','Transferred to staff'],['Unknown caller','0m 22s','Missed']].map(x=><div className="call-row" key={x[0]}><span>☎</span><div><strong>{x[0]}</strong><small>Today · {x[1]}</small></div><span className="badge confirmed">{x[2]}</span><button>View transcript</button></div>)}</section><section className="card agent-settings"><div className="card-head"><div><h2>Agent configuration</h2><p>Behavior and handoff settings</p></div></div><label>Greeting<textarea defaultValue="Thank you for calling The Olive Room. I'm Olivia, your virtual host. How may I help you today?"/></label><label>Voice<select><option>Olivia · Warm & Professional</option><option>James · Calm & Confident</option></select></label><label>Human handoff<select><option>Transfer after two failed attempts</option></select></label><button className="primary">Save configuration</button></section></div>{call&&<Modal title="Simulated AI call" close={()=>setCall(false)}><div className="call-simulation"><div className="agent-orb">AI<i/></div><h3>Olivia is listening...</h3><p>“Thank you for calling The Olive Room. How may I help you?”</p><div className="wave">{Array.from({length:20},(_,i)=><i style={{height:`${20+(i*17)%55}%`}} key={i}/>)}</div><button className="danger" onClick={()=>setCall(false)}>End simulation</button></div></Modal>}</main>
}

function Campaigns() {
  const [builder,setBuilder]=useState(false)
  return <main className="page"><PageHead title="Campaigns" subtitle="Bring guests back with targeted, measurable outreach." action="Create campaign" onAction={()=>setBuilder(true)}/><div className="provider-note"><b>Safe demo</b> Messages are not sent until a provider is connected and a campaign is explicitly activated.</div><section className="stats-grid"><Stat label="Attributed bookings" value="186" detail="+24% this month"/><Stat label="Attributed revenue" value="$18.6k" detail="Estimated from bookings"/><Stat label="Average open rate" value="48.2%" detail="+8.1% vs benchmark"/><Stat label="Active campaigns" value="6" detail="2 scheduled"/></section><section className="card campaign-grid">{[['Tuesday Special','Quiet-day promotion','Email + SMS','Active','42 bookings'],['We miss you','30-day win-back','Email','Active','28 bookings'],['Summer on the Patio','Seasonal','Email + WhatsApp','Scheduled','—'],['Birthday Celebration','Lifecycle automation','Email','Active','64 bookings']].map((x,i)=><article key={x[0]}><div className={`campaign-art art-${i}`}>↗</div><div><span className={`badge ${x[3]==='Active'?'confirmed':'pending'}`}>{x[3]}</span><h3>{x[0]}</h3><p>{x[1]}</p><small>{x[2]}</small><hr/><b>{x[4]}</b><small>Attributed result</small><button>View performance →</button></div></article>)}</section>{builder&&<CampaignBuilder close={()=>setBuilder(false)}/>}</main>
}

function CampaignBuilder({close}:{close:()=>void}) {
  const [step,setStep]=useState(1)
  return <div className="full-overlay"><header><button onClick={close}>×</button><div><strong>New campaign</strong><small>Draft saved locally</small></div><button className="secondary">Save draft</button></header><div className="builder-body"><aside>{['Objective','Audience','Message','Schedule','Review'].map((x,i)=><button className={step===i+1?'active':''} onClick={()=>setStep(i+1)} key={x}><b>{i+1}</b>{x}</button>)}</aside><main><p className="crumb">STEP {step} OF 5</p><h1>{['Choose your objective','Select your audience','Create your message','Schedule delivery','Review & approve'][step-1]}</h1><p>Set up a compliant, targeted campaign for your guests.</p>{step===1&&<div className="objective-grid">{['Fill quiet tables','Win back guests','Celebrate birthdays','Reward VIP guests','Request feedback','Promote an event'].map(x=><button onClick={()=>setStep(2)} key={x}><span>↗</span><strong>{x}</strong><small>Recommended audience and message template included</small></button>)}</div>}{step===2&&<><div className="audience-card"><b>Frequent guests · opted in</b><span>1,842 reachable guests</span><p>Visited at least twice in the last 90 days and provided marketing consent.</p></div><div className="audience-estimate"><strong>1,842</strong><span>estimated recipients</span><small>1,624 email · 1,108 SMS · 842 WhatsApp</small></div></>}{step===3&&<div className="message-editor"><label>Channel<div className="segment-chips"><button>Email</button><button>SMS</button><button>WhatsApp</button></div></label><label>Subject<input defaultValue="A special Tuesday at The Olive Room"/></label><label>Message<textarea defaultValue="Tuesday Special: Enjoy 20% off your next visit. Book your table today!"/></label><div className="phone-preview"><small>THE OLIVE ROOM</small><p>Tuesday Special: Enjoy 20% off your next visit. Book your table today!</p><button>Book your table</button></div></div>}{step>3&&<div className="empty-modal"><span>✓</span><h3>{step===4?'Choose a delivery window':'Campaign ready for approval'}</h3><p>Consent checks, unsubscribe rules, and frequency limits will be applied before activation.</p></div>}<footer><button className="secondary" disabled={step===1} onClick={()=>setStep(step-1)}>Back</button><button className="primary" onClick={()=>step<5?setStep(step+1):close()}>{step===5?'Approve demo campaign':'Continue'}</button></footer></main></div></div>
}

function Automation() {
  const [nodes,setNodes]=useState(['Customer has not visited for 30 days','Marketing consent is active','Wait 7 days','Send win-back offer','Check if offer was redeemed'])
  return <main className="page"><PageHead title="Marketing Automation" subtitle="Build always-on guest journeys with triggers, conditions, and actions." action="New workflow" onAction={()=>setNodes([...nodes,'New action'])}/><div className="automation-layout"><aside className="card node-library"><h3>Workflow blocks</h3>{['Trigger','Condition','Delay','Email','SMS','WhatsApp','Reward'].map(x=><button onClick={()=>setNodes([...nodes,x])} key={x}><span>＋</span>{x}</button>)}<small>External messages remain disabled until a provider is connected.</small></aside><section className="automation-canvas"><header><div><strong>30-day win-back journey</strong><small>Draft · Saved locally</small></div><button className="secondary">Test workflow</button><button className="primary">Activate demo</button></header><div className="flow">{nodes.map((x,i)=><div key={i} className={`flow-node n${i%4}`}><span>{i===0?'TRIGGER':i===1||i===4?'CONDITION':i===2?'DELAY':'ACTION'}</span><strong>{x}</strong><small>{i===0?'Guest segment updated daily':i===2?'Continue after elapsed time':'Edit configuration'}</small><button onClick={()=>setNodes(nodes.filter((_,j)=>j!==i))}>×</button>{i<nodes.length-1&&<i>↓</i>}</div>)}<button className="add-node" onClick={()=>setNodes([...nodes,'New action'])}>＋ Add step</button></div></section></div></main>
}

function Chatbot() {
  const [messages,setMessages]=useState([['bot','Welcome to The Olive Room! How can I help?'],['user','Do you have a table for 2 tonight?'],['bot','Yes — I have 7:15 PM or 8:30 PM available. Which works best?']])
  const [text,setText]=useState('')
  const send=()=>{if(!text)return;setMessages([...messages,['user',text],['bot','I can help with that. This demo uses your configured knowledge base and does not create a real booking.']]);setText('')}
  return <main className="page"><PageHead title="Website Chatbot" subtitle="Turn website conversations into helpful answers and reservations."/><div className="provider-note"><b>Interactive preview</b> Test responses below. Production AI requires a configured model provider.</div><div className="chat-layout"><section className="card agent-settings"><div className="card-head"><div><h2>Chat widget settings</h2><p>Branding and behavior</p></div></div><label>Widget name<input defaultValue="Olive Room Concierge"/></label><label>Welcome message<textarea defaultValue="Welcome to The Olive Room! How can I help?"/></label><label>Accent color<input type="color" defaultValue="#2d7d64"/></label><label>Languages<select><option>English, Spanish</option></select></label><button className="primary">Save changes</button></section><section className="chat-preview"><div className="chat-window"><header><span className="agent-orb small">AI</span><div><strong>Olive Room Concierge</strong><small>● Online</small></div><button>×</button></header><div className="messages">{messages.map((m,i)=><p className={m[0]} key={i}>{m[1]}</p>)}</div><form onSubmit={e=>{e.preventDefault();send()}}><input value={text} onChange={e=>setText(e.target.value)} placeholder="Ask about reservations, menus, hours..."/><button>↑</button></form></div></section></div></main>
}

function BookingWidget() {
  const [color,setColor]=useState('#2d7d64')
  const [step,setStep]=useState(1)
  const [device,setDevice]=useState<'desktop'|'mobile'>('desktop')
  const [seating,setSeating]=useState('Dining room')
  const [slot,setSlot]=useState('')
  const [copied,setCopied]=useState(false)
  const copy=()=>{navigator.clipboard?.writeText('<script src="https://widget.tablepilot.demo/book.js" data-location="olive-room"></script>');setCopied(true);setTimeout(()=>setCopied(false),1600)}
  return <main className="page booking-widget-page"><PageHead title="Booking Widget" subtitle="Create a polished, on-brand reservation experience for every guest."/>
    <div className="widget-topline"><div className="widget-status"><i/>Published <span>Last updated 4 minutes ago</span></div><div className="device-toggle"><button className={device==='desktop'?'active':''} onClick={()=>setDevice('desktop')}>Desktop</button><button className={device==='mobile'?'active':''} onClick={()=>setDevice('mobile')}>Mobile</button></div><button className="secondary" onClick={()=>setStep(1)}>Reset preview</button><button className="primary">Publish changes</button></div>
    <div className="widget-studio">
      <aside className="card widget-settings premium-settings">
        <div className="settings-tabs"><button className="active">Design</button><button>Booking rules</button><button>Embed</button></div>
        <div className="settings-section"><p className="settings-label">BRAND</p><label>Primary color<div className="color-control"><input type="color" value={color} onChange={e=>setColor(e.target.value)}/><input value={color.toUpperCase()} onChange={e=>setColor(e.target.value)}/></div></label><label>Widget style<select><option>Editorial</option><option>Minimal</option><option>Classic</option></select></label><label>Corner style<div className="choice-row"><button>Square</button><button className="active">Soft</button><button>Round</button></div></label></div>
        <div className="settings-section"><p className="settings-label">GUEST EXPERIENCE</p><label className="toggle-row"><span><b>Restaurant photography</b><small>Show a cover image in the booking flow</small></span><input type="checkbox" defaultChecked/></label><label className="toggle-row"><span><b>Seating preferences</b><small>Let guests choose an area</small></span><input type="checkbox" defaultChecked/></label><label className="toggle-row"><span><b>Special requests</b><small>Collect notes before confirmation</small></span><input type="checkbox" defaultChecked/></label><label className="toggle-row"><span><b>Alternative times</b><small>Improve conversion when full</small></span><input type="checkbox" defaultChecked/></label></div>
        <div className="settings-section"><p className="settings-label">EMBED</p><pre>{'<script src="https://widget.tablepilot.demo/book.js" data-location="olive-room"></script>'}</pre><button onClick={copy} className="copy-code">{copied?'Copied to clipboard':'Copy embed code'}</button></div>
      </aside>
      <section className={`widget-stage ${device}`}>
        <div className="preview-browser"><header><i/><i/><i/><span>theoliveroom.com/reservations</span></header>
          <div className="public-booking">
            <div className="booking-visual"><img src="https://images.unsplash.com/photo-1636405189493-181ecf851006?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwyfHxlbGVnYW50JTIwbW9kZXJuJTIwbWVkaXRlcnJhbmVhbiUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvciUyMHdhcm0lMjBldmVuaW5nJTIwZGluaW5nfGVufDF8fHx8MTc5MzIxMjkzMnww&ixlib=rb-4.1.0&q=80&w=1080" alt="Warm modern dining room at The Olive Room"/><div><span className="restaurant-monogram">O</span><h2>The Olive Room</h2><p>Modern Mediterranean dining in the heart of San Francisco.</p><div className="restaurant-meta"><span>★ 4.8</span><span>$$$</span><span>Hayes Valley</span></div></div><small>Photo by Jelezniac Bianca on Unsplash</small></div>
            <div className="booking-flow">
              <div className="booking-progress">{['Find a table','Your details','Confirmed'].map((x,i)=><div className={step>=i+1?'active':''} key={x}><i>{step>i+1?'✓':i+1}</i><span>{x}</span></div>)}</div>
              {step===1&&<div className="availability-step"><div className="booking-title"><p>RESERVE YOUR TABLE</p><h1>When would you like to join us?</h1><span>Instant confirmation · Free cancellation up to 24 hours</span></div><div className="search-fields"><label><span>Date</span><input type="date" defaultValue="2025-05-22"/></label><label><span>Party size</span><select><option>2 guests</option><option>3 guests</option><option>4 guests</option><option>6 guests</option></select></label><button style={{background:color}}>Search</button></div><div className="seating-choice"><p>Seating preference</p>{['Dining room','Garden patio','Bar seating'].map(x=><button className={seating===x?'active':''} style={seating===x?{borderColor:color,color}:undefined} onClick={()=>setSeating(x)} key={x}><i>{x==='Dining room'?'⌂':x==='Garden patio'?'☼':'□'}</i>{x}</button>)}</div><div className="available-times"><div><h3>Wednesday, May 22</h3><span>8 times available</span></div><p>EARLY EVENING</p><div className="slot-row">{['5:00 PM','5:30 PM','6:00 PM'].map(x=><button onClick={()=>{setSlot(x);setStep(2)}} style={{borderColor:color,color}} key={x}>{x}</button>)}</div><p>PRIME TIME <em>Most popular</em></p><div className="slot-row">{['6:30 PM','7:00 PM','7:30 PM'].map(x=><button onClick={()=>{setSlot(x);setStep(2)}} style={{borderColor:color,color}} key={x}>{x}</button>)}</div><p>LATER</p><div className="slot-row">{['8:15 PM','8:45 PM'].map(x=><button onClick={()=>{setSlot(x);setStep(2)}} style={{borderColor:color,color}} key={x}>{x}</button>)}</div></div><div className="booking-promise"><span>✓</span><p><b>Book with confidence</b>Your table is held instantly. We’ll send a confirmation and reminder.</p></div></div>}
              {step===2&&<div className="guest-details-step"><button className="back-link" onClick={()=>setStep(1)}>← Back to available times</button><div className="selected-booking"><div><span>MAY</span><strong>22</strong></div><p><b>Wednesday at {slot || '7:00 PM'}</b><span>2 guests · {seating}</span></p><button onClick={()=>setStep(1)}>Change</button></div><div className="booking-title"><p>ALMOST THERE</p><h1>Tell us about yourself</h1><span>Your details are only used to manage this reservation.</span></div><div className="guest-form"><label>Full name<input placeholder="Your name"/></label><label>Mobile number<input placeholder="+1 (415) 555-0100"/></label><label className="wide">Email address<input type="email" placeholder="you@example.com"/></label><label className="wide">Special requests <em>Optional</em><textarea placeholder="Celebrating something? Dietary needs or accessibility requests?"/></label><label className="consent wide"><input type="checkbox"/>Send me occasional news and special offers from The Olive Room.</label><button className="wide confirm-booking" style={{background:color}} onClick={()=>setStep(3)}>Confirm reservation</button><small className="wide privacy">By booking, you agree to the reservation and cancellation policies.</small></div></div>}
              {step===3&&<div className="confirmation-step"><div className="success-mark" style={{background:color}}>✓</div><p>YOU’RE ALL SET</p><h1>Your table is confirmed</h1><span>A confirmation has been sent to your email and phone.</span><div className="confirmation-card"><div className="confirmation-date"><span>MAY</span><b>22</b></div><div><strong>The Olive Room</strong><p>Wednesday · {slot || '7:00 PM'}</p><p>2 guests · {seating}</p></div></div><div className="confirmation-actions"><button>Add to calendar</button><button>Get directions</button></div><button className="manage-link" onClick={()=>setStep(1)}>Manage or cancel reservation</button><div className="restaurant-note"><span>O</span><p><b>A note from the team</b>We look forward to welcoming you. Smart casual attire is recommended.</p></div></div>}
              <footer className="widget-footer"><span>Powered by <b>TablePilot</b></span><a>Privacy</a><a>Terms</a></footer>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
}

function Integrations() {
  const integrations=[['Square','POS','Connected'],['Stripe','Payments','Connected'],['Twilio','Voice & SMS','Not connected'],['Mailchimp','Email','Not connected'],['WhatsApp Business','Messaging','Not connected'],['Google Business','Reservations','Connected'],['Toast','POS','Not connected'],['Google Analytics','Analytics','Connected']]
  const [selected,setSelected]=useState<string[]|null>(null)
  return <main className="page"><PageHead title="Integrations" subtitle="Connect TablePilot to the tools that power your restaurant."/><div className="provider-note"><b>Connection status is explicit</b> Demo integrations never send data or access external services.</div><div className="segment-chips"><button>All</button><button>Connected</button><button>POS</button><button>Payments</button><button>Messaging</button></div><section className="integration-grid">{integrations.map((x,i)=><article className="card" key={x[0]}><span className={`integration-logo c${i}`}>{x[0][0]}</span><div><h3>{x[0]}</h3><p>{x[1]}</p></div><span className={`badge ${x[2]==='Connected'?'confirmed':''}`}>{x[2]}</span><button onClick={()=>setSelected(x)}>{x[2]==='Connected'?'Configure':'View setup'}</button></article>)}</section>{selected&&<Modal title={`${selected[0]} integration`} close={()=>setSelected(null)}><div className="integration-modal"><span className="integration-logo">{selected[0][0]}</span><h3>{selected[2]}</h3><p>Follow your provider’s secure connection flow to enable this integration. Credentials are never stored in frontend code.</p><ol><li>Sign in to your {selected[0]} account</li><li>Authorize the required permissions</li><li>Choose locations and sync options</li></ol><button className="primary" disabled={selected[2]!=='Connected'}>{selected[2]==='Connected'?'Save configuration':'Provider connection required'}</button></div></Modal>}</main>
}

function Modal({title,children,close}:{title:string;children:React.ReactNode;close:()=>void}) { return <div className="modal-backdrop" onMouseDown={close}><section className="modal" onMouseDown={e=>e.stopPropagation()}><header><h2>{title}</h2><button onClick={close}>×</button></header>{children}</section></div> }
function Drawer({children,close}:{children:React.ReactNode;close:()=>void}) { return <div className="modal-backdrop" onMouseDown={close}><aside className="drawer" onMouseDown={e=>e.stopPropagation()}><button className="drawer-close" onClick={close}>×</button>{children}</aside></div> }
function NotFound(){return <main className="page empty-page"><b>404</b><h1>Page not found</h1><NavLink to="/">Return to dashboard</NavLink></main>}

const special: Record<string, React.ComponentType> = {
  '/reservations': ReservationsPage, '/floor-plan': FloorPlan, '/guest-book': GuestBook, '/analytics': Analytics,
  '/ai-voice': VoiceAgent, '/campaigns': Campaigns, '/automation': Automation, '/chatbot': Chatbot,
  '/booking-widget': BookingWidget, '/integrations': Integrations,
}

function DynamicPage({path}:{path:string}) {
  const Component=special[path]
  if(Component)return <Component/>
  return <StandardPage data={pageData[path]}/>
}

export const router = createBrowserRouter([
  { path:'/', Component:Shell, children:[
    { index:true, Component:Dashboard },
    ...sections.flatMap(s=>s.items).filter(i=>i.path!=='/').map(i=>({path:i.path.slice(1), element:<DynamicPage path={i.path}/> })),
    { path:'*', Component:NotFound },
  ]},
])
