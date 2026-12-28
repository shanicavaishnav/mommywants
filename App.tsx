import { useEffect, useState, type ReactNode } from 'react'
import { LayoutDashboard, Calculator, Settings, Search, ChevronDown, PanelLeft, Trash2 } from 'lucide-react'
import { STAGES } from './data'

const STATUS = ['Not Started', 'In Progress', 'Needs Attention', 'Completed', 'Blocked']
const DOT: Record<string, string> = { 'Not Started': 'bg-slate-300', 'In Progress': 'bg-indigo-500', 'Needs Attention': 'bg-amber-500', Completed: 'bg-emerald-500', Blocked: 'bg-rose-500' }
const ITEMS = STAGES.flatMap((s, si) => s.items.map(i => ({ ...i, si })))
type Row = Record<string, string>
type Item = { status: string; tasks: { t: string; done: boolean }[]; notes: string; docs: Row[]; scope: string; rationale: string; at: string }
const blank = (): Item => ({ status: 'Not Started', tasks: ['Gather inputs', 'Draft a first version', 'Record the decision'].map(t => ({ t, done: false })), notes: '', docs: [], scope: '', rationale: '', at: '' })
type State = { items: Record<string, Item>; w: Record<string, any>; members: Row[]; profile: Row; log: string[] }
const INIT: State = { items: {}, w: {}, members: [], profile: { name: 'My Startup', industry: 'SaaS' }, log: [] }
const load = (): State => { try { return { ...INIT, ...JSON.parse(localStorage.getItem('founder-os') || '{}') } } catch { return INIT } }
const num = (v: unknown) => Number(v) || 0
const money = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
const now = () => new Date().toLocaleString('en-IN')

// Editable list of records, shared by every widget
function Rows({ rows, set, cols, add = 'Add' }: { rows: Row[]; set: (r: Row[]) => void; cols: [string, string, (string | string[])?][]; add?: string }) {
  return <div className="space-y-2">{rows.map((r, i) => <div key={i} className="flex flex-wrap items-center gap-2">
    {cols.map(([k, label, type]) => {
      const on = (v: string) => set(rows.map((x, j) => j === i ? { ...x, [k]: v } : x))
      return <label key={k} className="min-w-28 flex-1 text-xs">{label}{Array.isArray(type)
        ? <select className="input" value={r[k] || type[0]} onChange={e => on(e.target.value)}>{type.map(o => <option key={o}>{o}</option>)}</select>
        : <input className="input" type={type || 'text'} value={r[k] || (type === 'range' ? '0' : '')} onChange={e => on(e.target.value)} />}</label>
    })}
    <button aria-label="Remove" onClick={() => set(rows.filter((_, j) => j !== i))}><Trash2 size={14} /></button></div>)}
    <button className="ghost" onClick={() => set([...rows, {}])}>{add}</button></div>
}
function Fields({ v, set, f }: { v: Row; set: (v: Row) => void; f: [string, string, string?][] }) {
  return <div className="grid gap-2 sm:grid-cols-2">{f.map(([k, label, type]) => <label key={k} className="text-xs">{label}{type === 'range' && `: ${v[k] || 5}`}
    <input className="input" type={type || 'text'} min={type === 'range' ? 1 : undefined} max={type === 'range' ? 10 : undefined} value={v[k] ?? (type === 'range' ? '5' : '')} onChange={e => set({ ...v, [k]: e.target.value })} /></label>)}</div>
}
const Metric = ({ label, value }: { label: string; value: ReactNode }) => <div className="card"><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-semibold">{value}</p></div>

function Widget({ title, v, set }: { title: string; v: any; set: (v: any) => void }) {
  const [tab, setTab] = useState('Handles')
  const rows: Row[] = v.rows || []
  const setRows = (r: Row[]) => set({ ...v, rows: r })
  switch (title) {
    case 'Define the problem': return <Fields v={v} set={set} f={[['icp', 'Ideal customer'], ['pain', 'Painful workaround'], ['fail', 'Why incumbents fail'], ['sev', 'Severity (1–10)', 'range']]} />
    case 'Register the business': return <Fields v={v} set={set} f={[['legal', 'Legal name'], ['cin', 'CIN'], ['pan', 'PAN'], ['gst', 'GSTIN']]} />
    case 'Pricing': {
      const mrr = rows.reduce((a, r) => a + num(r.price) * num(r.subs), 0)
      return <><Rows rows={rows} set={setRows} add="Add tier" cols={[['name', 'Tier'], ['price', 'Monthly price', 'number'], ['subs', 'Target subscribers', 'number'], ['features', 'Features']]} /><p className="mt-2 font-medium text-emerald-600">MRR {money(mrr)}, ARR {money(mrr * 12)}</p></>
    }
    case 'Branding': return <div className="space-y-2"><div className="flex gap-2">{['Handles', 'Colors', 'Preview'].map(t => <button key={t} className={t === tab ? 'btn' : 'ghost'} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Handles' && <Rows rows={rows} set={setRows} add="Add handle" cols={[['net', 'Network'], ['handle', 'Handle'], ['state', 'Status', ['Pending', 'Connected']]]} />}
      {tab === 'Colors' && <Fields v={v} set={set} f={[['c1', 'Primary', 'color'], ['c2', 'Background', 'color']]} />}
      {tab === 'Preview' && <div className="rounded-lg border p-4" style={{ background: v.c2 || '#ffffff', color: v.c1 || '#4f46e5' }}><b>Your brand</b><p className="text-sm">A live preview card.</p><span className="mt-2 inline-block rounded px-3 py-1 text-sm text-white" style={{ background: v.c1 || '#4f46e5' }}>Get started</span></div>}</div>
    case 'Hiring': {
      const cols = ['Screening', 'Interview', 'Offer', 'Hired']
      return <><div className="grid gap-2 sm:grid-cols-4">{cols.map((c, ci) => <div key={c} className="rounded-md bg-slate-50 p-2 text-sm"><b>{c}</b>{rows.map((r, i) => (r.stage || 'Screening') === c && <div key={i} className="card mt-1 p-2!">{r.name || 'Unnamed'} <span className="text-slate-500">{r.role}</span>{ci < 3 && <button className="ghost block" onClick={() => setRows(rows.map((x, j) => j === i ? { ...x, stage: cols[ci + 1] } : x))}>Advance</button>}</div>)}</div>)}</div><div className="mt-2"><Rows rows={rows} set={setRows} add="Add candidate" cols={[['name', 'Name'], ['role', 'Role']]} /></div></>
    }
    case 'Marketing plan': {
      const total = rows.reduce((a, r) => a + num(r.budget), 0)
      return <><Rows rows={rows} set={setRows} add="Add channel" cols={[['name', 'Channel'], ['budget', 'Budget (slide)', 'range']]} />
        <p className="text-xs text-slate-500">Each slider step is ₹10,000.</p><Fields v={v} set={set} f={[['cac', 'Target CAC (₹)', 'number']]} />
        <p className="mt-2 font-medium">Budget {money(total * 10000)}, est. conversions {num(v.cac) ? Math.floor(total * 10000 / num(v.cac)) : '—'}</p></>
    }
    case 'Revenue': {
      const arpu = num(v.cust) ? num(v.mrr) / num(v.cust) : 0
      return <><Fields v={v} set={set} f={[['mrr', 'MRR', 'number'], ['cust', 'Paying customers', 'number'], ['churn', 'Monthly churn %', 'number'], ['gm', 'Gross margin %', 'number']]} /><p className="mt-2 font-medium text-emerald-600">ARPU {money(arpu)}, LTV {num(v.churn) ? money(arpu * num(v.gm) / num(v.churn)) : '—'}</p></>
    }
    default: return null
  }
}
const WIDGETS = ['Define the problem', 'Register the business', 'Pricing', 'Branding', 'Hiring', 'Marketing plan', 'Revenue']

function Simulator({ v, set, close }: { v: any; set: (v: any) => void; close: () => void }) {
  const d = { cash: 2000000, burn: 200000, hires: 1, pay: 80000, extra: 10000, ...v }
  const now_ = d.burn > 0 ? d.cash / d.burn : Infinity
  const next = d.cash / (num(d.burn) + d.hires * d.pay + num(d.extra)) 
  const show = (n: number) => Number.isFinite(n) ? n.toFixed(1) + ' mo' : '—'
  const F: [string, string, number?, number?][] = [['cash', 'Cash balance'], ['burn', 'Monthly burn'], ['hires', 'Planned hires', 20, 1], ['pay', 'Monthly pay per hire', 500000, 5000], ['extra', 'Extra cloud/SaaS', 200000, 1000]]
  return <div className="fixed inset-0 z-20 grid place-items-center bg-slate-900/40 p-4"><div className="card max-h-full w-full max-w-lg space-y-3 overflow-auto"><h2 className="font-semibold">Runway & Hiring Simulator</h2>
    {F.map(([k, label, max, step]) => <label key={k} className="block text-sm">{label}{max && `: ${d[k].toLocaleString('en-IN')}`}<input className="input" type={max ? 'range' : 'number'} min={0} max={max} step={step} value={d[k]} onChange={e => set({ ...d, [k]: num(e.target.value) })} /></label>)}
    <div className="grid grid-cols-3 gap-2"><Metric label="Current" value={show(now_)} /><Metric label="Projected" value={show(next)} /><Metric label="Change" value={<span className={next < now_ ? 'text-rose-600' : 'text-emerald-600'}>{show(next - now_)}</span>} /></div>
    <button className="btn" onClick={close}>Close</button></div></div>
}

export default function App() {
  const [s, setS] = useState(load)
  const [view, setView] = useState('dash') // 'dash' | 'admin' | 'stage:n' | item id
  const [side, setSide] = useState(true)
  const [sim, setSim] = useState(false)
  const [q, setQ] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const [tab, setTab] = useState('Team Members')
  const [open, setOpen] = useState<number[]>([0])
  const [task, setTask] = useState('')
  const [invite, setInvite] = useState<Row>({ role: 'Co-founder' })

  useEffect(() => { try { localStorage.setItem('founder-os', JSON.stringify(s)) } catch { setToast('Could not save in this browser') } }, [s])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2500); return () => clearTimeout(t) }, [toast])
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setQ('') } if (e.key === 'Escape') { setQ(null); setSim(false) } }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  }, [])

  const get = (id: string) => s.items[id] || blank()
  const addLog = (m: string) => setS(p => ({ ...p, log: [`${now()}: ${m}`, ...p.log].slice(0, 50) }))
  const patch = (id: string, x: Partial<Item>) => setS(p => ({ ...p, items: { ...p.items, [id]: { ...(p.items[id] || blank()), ...x } } }))
  const pct = (list: { id: string }[]) => Math.round(list.filter(i => get(i.id).status === 'Completed').length / list.length * 100)
  const go = (v: string) => { setView(v); setQ(null); setTask('') }
  const item = ITEMS.find(i => i.id === view)
  const si = item ? item.si : view.startsWith('stage:') ? Number(view.slice(6)) : -1
  const stage = STAGES[si]
  const Dot = ({ id }: { id: string }) => <span className={`inline-block size-2 shrink-0 rounded-full ${DOT[get(id).status]}`} />
  const Bar = ({ n }: { n: number }) => <div className="h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-emerald-500" style={{ width: n + '%' }} /></div>
  const nav = 'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-slate-50'

  const body = () => {
    if (item) {
      const d = get(item.id), idx = ITEMS.indexOf(item)
      return <>
        <div className="flex flex-wrap gap-2"><button className="ghost" onClick={() => go('stage:' + si)}>Back</button>
          <select aria-label="Status" className="input w-auto!" value={d.status} onChange={e => { patch(item.id, { status: e.target.value }); addLog(`${item.title} set to ${e.target.value}`) }}>{STATUS.map(x => <option key={x}>{x}</option>)}</select>
          <button className="btn" onClick={() => { try { localStorage.setItem('founder-os', JSON.stringify(s)); addLog('Saved ' + item.title); setToast('Saved') } catch { setToast('Could not save') } }}>Save</button></div>
        <h1 className="text-2xl font-semibold">{item.title}</h1>
        <div className="grid gap-3 md:grid-cols-3">{[['Strategic Purpose', item.why], ['If Skipped', item.skip], ['Common Founder Mistake', item.mistake]].map(([h, t]) => <div key={h} className="card text-sm"><b>{h}</b><p>{t}</p></div>)}</div>
        {WIDGETS.includes(item.title) && <div className="card"><Widget key={item.id} title={item.title} v={s.w[item.title] || {}} set={v => setS(p => ({ ...p, w: { ...p.w, [item.title]: v } }))} /></div>}
        <div className="card space-y-1 text-sm"><b>Action Tasks</b>{d.tasks.map((t, i) => <div key={i} className="flex gap-2"><label className="flex-1"><input type="checkbox" checked={t.done} onChange={() => patch(item.id, { tasks: d.tasks.map((x, j) => j === i ? { ...x, done: !x.done } : x) })} /> {t.t}</label><button aria-label="Delete task" onClick={() => patch(item.id, { tasks: d.tasks.filter((_, j) => j !== i) })}><Trash2 size={14} /></button></div>)}
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (task.trim()) patch(item.id, { tasks: [...d.tasks, { t: task.trim(), done: false }] }); setTask('') }}><input className="input" placeholder="New task" value={task} onChange={e => setTask(e.target.value)} /><button className="ghost">Add</button></form></div>
        <label className="card block text-sm"><b>Founder Notes</b> <span className="text-slate-400">autosaved</span><textarea className="input" rows={4} value={d.notes} onChange={e => patch(item.id, { notes: e.target.value })} /></label>
        <div className="card text-sm"><b>Documents & Artifacts</b><Rows rows={d.docs} set={docs => patch(item.id, { docs })} add="Add link" cols={[['name', 'Name'], ['url', 'Link', 'url']]} />{d.docs.map((x, i) => /^https?:\/\//.test(x.url || '') && <a key={i} className="mr-3 text-indigo-600 underline" href={x.url} target="_blank" rel="noreferrer">{x.name || x.url}</a>)}</div>
        <div className="card space-y-2 text-sm"><b>Official Founder Decision Record</b><input className="input" placeholder="Decision scope" value={d.scope} onChange={e => patch(item.id, { scope: e.target.value, at: now() })} /><textarea className="input" placeholder="Agreed rationale" value={d.rationale} onChange={e => patch(item.id, { rationale: e.target.value, at: now() })} />{d.at && <p className="text-slate-400">Updated {d.at}</p>}</div>
        <div className="flex justify-between">{[idx - 1, idx + 1].map((n, k) => ITEMS[n] ? <button key={k} className="ghost" onClick={() => go(ITEMS[n].id)}>{k ? 'Next: ' : 'Previous: '}{ITEMS[n].title}</button> : <span key={k} />)}</div></>
    }
    if (stage) return <><h1 className="text-2xl font-semibold">{stage.name}</h1><p className="text-slate-500">{stage.tag}</p>
      <div className="grid size-24 place-items-center rounded-full" style={{ background: `conic-gradient(#10b981 ${pct(stage.items)}%, #f1f5f9 0)` }}><span className="grid size-18 place-items-center rounded-full bg-white font-semibold">{pct(stage.items)}%</span></div>
      <div className="grid gap-3 md:grid-cols-2">{stage.items.map(i => <button key={i.id} className="card text-left text-sm" onClick={() => go(i.id)}><p className="flex items-center gap-2 font-medium"><Dot id={i.id} />{i.title}</p><p className="text-slate-500">{i.why}</p><p className="text-xs">{get(i.id).status}, {get(i.id).tasks.length} tasks{get(i.id).rationale && ', decision logged'}</p></button>)}</div></>
    if (view === 'admin') return <><div className="flex gap-2">{['Team Members', 'Workspace Profile', 'Audit Log'].map(t => <button key={t} className={t === tab ? 'btn' : 'ghost'} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Team Members' && <div className="card space-y-3 text-sm">{s.members.map((m, i) => <p key={i}>{m.name}, {m.email} ({m.role})</p>)}
        <form className="grid gap-2 sm:grid-cols-4" onSubmit={e => { e.preventDefault(); setS(p => ({ ...p, members: [...p.members, invite] })); addLog('Added ' + invite.name); setInvite({ role: 'Co-founder' }) }}>
          {['name', 'email'].map(k => <input key={k} required className="input" type={k === 'email' ? 'email' : 'text'} placeholder={k} value={invite[k] || ''} onChange={e => setInvite({ ...invite, [k]: e.target.value })} />)}
          <select aria-label="Role" className="input" value={invite.role} onChange={e => setInvite({ ...invite, role: e.target.value })}>{['Co-founder', 'Team', 'Advisor'].map(r => <option key={r}>{r}</option>)}</select><button className="btn">Add member</button></form><p className="text-slate-400">Prototype: no invitation email is sent.</p></div>}
      {tab === 'Workspace Profile' && <div className="card"><Fields v={s.profile} set={profile => setS(p => ({ ...p, profile }))} f={[['name', 'Company name'], ['industry', 'Industry']]} /></div>}
      {tab === 'Audit Log' && <div className="card text-sm">{s.log.length ? s.log.map((l, i) => <p key={i}>{l}</p>) : 'No actions yet.'}</div>}</>
    const rank = ['Needs Attention', 'In Progress', 'Not Started']
    const focus = ITEMS.filter(i => rank.includes(get(i.id).status)).sort((a, b) => rank.indexOf(get(a.id).status) - rank.indexOf(get(b.id).status)).slice(0, 3)
    return <><h1 className="text-2xl font-semibold">Founder Dashboard</h1><div className="card"><p>Overall progress {pct(ITEMS)}%</p><Bar n={pct(ITEMS)} /></div>
      <div className="grid gap-3 sm:grid-cols-5">{STAGES.map((x, i) => <button key={x.name} className="card text-left text-sm" onClick={() => go('stage:' + i)}>{x.name}<p className="font-semibold">{pct(x.items)}%</p><Bar n={pct(x.items)} /></button>)}</div>
      <div className="card"><b>Today’s Focus</b>{focus.map(i => <button key={i.id} className={nav} onClick={() => go(i.id)}><Dot id={i.id} />{i.title}</button>)}</div>
      <div className="card text-sm"><b>Milestones</b>{STAGES.map(x => <p key={x.name}>{pct(x.items) === 100 ? '✓' : '○'} {x.name} complete</p>)}</div>
      <div className="card text-sm"><b>Recent activity</b>{s.log.slice(0, 5).map((l, i) => <p key={i}>{l}</p>)}{!s.log.length && <p>No activity yet.</p>}</div>
      <button className="btn" onClick={() => setSim(true)}>Open runway simulator</button></>
  }

  return <div className="flex min-h-screen bg-white text-slate-700">
    {side && <aside className="sticky top-0 h-screen w-56 shrink-0 overflow-y-auto border-r border-slate-200 p-3 md:w-64">
      <p className="mb-2 font-semibold">{s.profile.name} · Founder OS</p>
      <button className={nav} onClick={() => setQ('')}><Search size={15} />Search (Ctrl/⌘ K)</button>
      <button className={nav} onClick={() => go('dash')}><LayoutDashboard size={15} />Founder Dashboard</button>
      <button className={nav} onClick={() => setSim(true)}><Calculator size={15} />Runway & Hiring Simulator</button>
      {STAGES.map((x, n) => <div key={x.name}><div className="flex items-center"><button aria-label={'Expand ' + x.name} onClick={() => setOpen(o => o.includes(n) ? o.filter(y => y !== n) : [...o, n])}><ChevronDown size={14} className={open.includes(n) ? '' : '-rotate-90'} /></button><button className={nav + ' font-medium'} onClick={() => go('stage:' + n)}>0{n + 1} {x.name}<span className="ml-auto text-xs">{pct(x.items)}%</span></button></div>
        {open.includes(n) && x.items.map(i => <button key={i.id} className={`${nav} pl-6 ${view === i.id ? 'bg-slate-100' : ''}`} onClick={() => go(i.id)}><Dot id={i.id} />{i.title}</button>)}</div>)}
      <button className={nav} onClick={() => go('admin')}><Settings size={15} />Admin / Settings</button></aside>}
    <main className="min-w-0 flex-1">
      <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3 text-sm"><button aria-label="Toggle sidebar" onClick={() => setSide(!side)}><PanelLeft size={18} /></button>
        <span className="mr-auto">{[stage?.name, item?.title].filter(Boolean).join(' / ') || (view === 'admin' ? 'Settings' : 'Dashboard')}</span>
        <select aria-label="Stage" className="input w-auto!" value={si} onChange={e => go('stage:' + e.target.value)}><option value={-1} disabled>Stage</option>{STAGES.map((x, i) => <option key={i} value={i}>{x.name}</option>)}</select>
        {stage && <span className="w-24"><Bar n={pct(stage.items)} /></span>}<button className="ghost" onClick={() => setSim(true)}>Simulator</button><button className="ghost" onClick={() => go('admin')}>Team</button></header>
      <div className="mx-auto max-w-4xl space-y-4 p-4">{body()}</div></main>
    {q !== null && <div className="fixed inset-0 z-20 bg-slate-900/40 p-4" onClick={() => setQ(null)}><div className="card mx-auto max-h-96 max-w-md overflow-auto" onClick={e => e.stopPropagation()}><input autoFocus className="input" placeholder="Jump to…" value={q} onChange={e => setQ(e.target.value)} />
      {[...STAGES.map((x, i) => ['stage:' + i, x.name]), ['dash', 'Founder Dashboard'], ['admin', 'Admin / Settings'], ...ITEMS.map(i => [i.id, i.title + (get(i.id).scope ? ' — ' + get(i.id).scope : '')])].filter(([, t]) => t.toLowerCase().includes(q.toLowerCase())).map(([id, t]) => <button key={id} className={nav} onClick={() => go(id)}>{t}</button>)}</div></div>}
    {sim && <Simulator v={s.w.sim} set={v => setS(p => ({ ...p, w: { ...p.w, sim: v } }))} close={() => setSim(false)} />}
    {toast && <div role="status" className="fixed right-4 bottom-4 rounded-md bg-slate-800 px-4 py-2 text-sm text-white">{toast}</div>}
  </div>
}
