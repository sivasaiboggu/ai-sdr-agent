import { useLayoutEffect, useRef, useState } from 'react'
import { CircleCheck, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, Badge, DemoDataNotice, EmptyState, PageHeader, RecordsUnavailable, SkeletonRows } from '../components/ui'
import LeadDrawer from '../components/LeadDrawer'
import { isPendingMail, sameCompany, SEED_DRAFTS, SEED_PEOPLE, useLiveData, type Person } from '../lib/data'
import type { ToastTone } from '../App'

const filters = { all: 'Everyone', verified: 'Email checked', unverified: 'Email not checked' } as const
type Filter = keyof typeof filters

export default function Leads({ query, onToast }: { query: string; onToast: (msg: string, tone?: ToastTone) => void }) {
  const { data, loading } = useLiveData()
  const [params, setParams] = useSearchParams()
  const filter: Filter = params.get('verification') === 'verified' ? 'verified' : params.get('verification') === 'unverified' ? 'unverified' : 'all'
  const sort = params.get('sort') === 'name' ? 'name' : 'score'
  const [selected, setSelected] = useState<Person | null>(null)
  const company = params.get('company') ?? ''
  const live = Boolean(data?.live)
  const allPeople = live ? data?.people ?? [] : SEED_PEOPLE
  const companies = Array.from(new Set([...allPeople.map((person) => person.company), ...(company ? [company] : [])])).sort()
  const search = query.trim().toLowerCase()
  const matches = allPeople.filter((person) =>
    (!company || sameCompany(person.company, company)) &&
    [person.name, person.email, person.title, person.company].some((field) => field.toLowerCase().includes(search)),
  )
  const verified = matches.filter((person) => person.verified).length
  const counts = { all: matches.length, verified, unverified: matches.length - verified }
  const list = matches.filter((person) => filter === 'all' || person.verified === (filter === 'verified'))
    .sort((a, b) => (sort === 'score' ? b.score - a.score : 0) || a.name.localeCompare(b.name))

  // Sorting motion: when the order changes, each row slides from its old
  // position to its new one (FLIP) instead of jumping. Rows with no recorded
  // position, such as first paint or a fresh filter, appear in place.
  const rowRefs = useRef(new Map<string, HTMLTableRowElement>())
  const rowTops = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    // Reduced motion: rows appear in place, no FLIP move.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers: number[] = []
    rowRefs.current.forEach((el, key) => {
      const now = el.getBoundingClientRect().top
      const prev = rowTops.current.get(key)
      rowTops.current.set(key, now)
      if (prev === undefined || prev === now) return
      el.style.transition = 'none'
      el.style.transform = `translateY(${prev - now}px)`
      void el.getBoundingClientRect()
      el.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
      el.style.transform = ''
      timers.push(window.setTimeout(() => { el.style.transition = '' }, 300))
    })
    return () => { timers.forEach((timer) => window.clearTimeout(timer)) }
  }, [list])

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const draft = selected?.email && (live
    ? data?.campaigns?.mails.find((m) => m.email.toLowerCase() === selected.email.toLowerCase() && sameCompany(m.company, selected.company) && isPendingMail(m.status))
    : SEED_DRAFTS.find((m) => m.to.toLowerCase() === selected.email.toLowerCase() && m.company === selected.company))
  const peers = selected ? allPeople.filter((p) => p !== selected && sameCompany(p.company, selected.company)) : []

  return (
    <>
      <PageHeader title="Who to write to" subtitle="Find the people at a company and check their email addresses." />
      {loading ? <div className="panel lead-register"><SkeletonRows rows={6} /><p className="sr-only" role="status">Loading leads…</p></div> : live && !data?.people ? <RecordsUnavailable>People records are unavailable.</RecordsUnavailable> : (
        <>
          {!live && <DemoDataNotice what="people" />}
          <div className="panel lead-register">
            <div className="filter-bar" aria-label="Lead filters">
              {(Object.keys(filters) as Filter[]).map((value) => (
                <button key={value} type="button" className="filter-button" onClick={() => setFilter('verification', value === 'all' ? '' : value)} aria-pressed={filter === value}>
                  {filters[value]} <span className="text-xs tabular">{counts[value]}</span>
                </button>
              ))}
              <select value={company} onChange={(event) => setFilter('company', event.target.value)}
                aria-label="Filter by company" className="input max-w-full">
                <option value="">All companies</option>
                {companies.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={sort} className="input sort-select" aria-label="Sort people"
                onChange={(event) => setFilter('sort', event.target.value === 'score' ? '' : event.target.value)}>
                <option value="score">Highest fit</option>
                <option value="name">Name A to Z</option>
              </select>
            </div>
            {list.length === 0 ? (
              <EmptyState inline icon={Search} title={allPeople.length ? "No matching people" : "No people yet"}
                body={allPeople.length ? "Clear the search or change a filter." : "Look up a company to find people."}
                action={!allPeople.length && <Link to="/chat" className="text-link">Look up a company</Link>} />
            ) : (
              <table className="lead-table" role="table">
                <caption className="sr-only">{list.length} matching leads</caption>
                <thead role="rowgroup"><tr role="row">
                  {['Person', 'Company', 'Email', 'Fit', 'Status'].map((label) => <th key={label} scope="col" role="columnheader">{label}</th>)}
                </tr></thead>
                <tbody role="rowgroup">
                  {list.map((p) => (
                    <tr role="row" key={`${p.company}-${p.email || p.name}`}
                      ref={(el) => {
                        const key = `${p.company}-${p.email || p.name}`
                        if (el) rowRefs.current.set(key, el)
                        else rowRefs.current.delete(key)
                      }}>
                      <td role="cell">
                        <div className="flex items-center gap-3">
                          <Avatar name={p.name} />
                          <div>
                            <button className="lead-link font-semibold" type="button" onClick={() => setSelected(p)}>{p.name}</button>
                            <p className="text-sm text-muted">{p.title}</p>
                          </div>
                        </div>
                      </td>
                      <td role="cell" className="text-sm"><span aria-hidden="true" className="lead-field-label md:hidden">Company</span>{p.company}</td>
                      <td role="cell" className="break-all text-xs text-muted"><span aria-hidden="true" className="lead-field-label md:hidden">Email</span>{p.email || 'No email on file'}</td>
                      <td role="cell">
                        <div className="score-line">
                          <span aria-hidden="true" className="lead-field-label md:hidden">Score</span>
                          <meter min={0} max={100} value={p.score} aria-label="Fit score" />
                          <span className="tabular text-sm font-semibold" aria-hidden="true">{p.score}</span>
                        </div>
                      </td>
                      <td role="cell"><Badge tone={p.verified ? 'verified' : 'muted'}>{p.verified && <CircleCheck size={16} />}{p.verified ? 'Email checked' : 'Not checked'}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
      <LeadDrawer person={selected} peers={peers} draft={draft || undefined} onClose={() => setSelected(null)} onSelect={setSelected} onToast={onToast} />
    </>
  )
}
