import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Route, Routes, useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { NAV, Sidebar, Topbar, useBackendHealth } from './components/layout'
import { ActionLink, Button, LoadingState, PageHeader } from './components/ui'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'

const CommandPalette = lazy(() => import('./components/CommandPalette'))
const About = lazy(() => import('./pages/About'))
const Discover = lazy(() => import('./pages/Discover'))
const Campaigns = lazy(() => import('./pages/Campaigns'))
const Leads = lazy(() => import('./pages/Leads'))
const Drafts = lazy(() => import('./pages/Drafts'))
const Replies = lazy(() => import('./pages/Replies'))
const Chat = lazy(() => import('./pages/Chat'))

export type ToastTone = 'success' | 'error' | 'info'

const toastIcons = { success: CheckCircle2, error: AlertTriangle, info: Info }

// Toast motion (framer-motion-variants): one shared ease curve, enter 260ms,
// exit 160ms, exits faster than entrances. Reduced motion gets opacity only.
const toastVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.25, 0.9, 0.3, 1] } },
  exit: { opacity: 0, y: 8, transition: { duration: 0.16, ease: [0.25, 0.9, 0.3, 1] } },
}
const toastVariantsReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

class RouteBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <PageHeader title="This page couldn’t load"
        subtitle="Reload this page or return to the overview."
        actions={<><Button variant="brand" onClick={() => window.location.reload()}>Reload page</Button><ActionLink to="/">Overview</ActionLink></>} />
    )
  }
}

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [paletteUsed, setPaletteUsed] = useState(false)
  const [toast, setToast] = useState<{ msg: string; tone: ToastTone } | null>(null)
  const toastTimer = useRef<number>()
  const main = useRef<HTMLElement>(null)
  const { pathname, key: locationKey } = useLocation()
  const navigationType = useNavigationType()
  const [params, setParams] = useSearchParams()
  const [searchEdit, setSearchEdit] = useState<{ path: string; key: string; value: string } | null>(null)
  const urlQuery = params.get('q') ?? ''
  const editingHere = searchEdit?.path === pathname &&
    (searchEdit.key === locationKey || navigationType === 'REPLACE')
  const query = editingHere ? searchEdit.value : urlQuery

  useEffect(() => {
    if (!searchEdit) return
    if (!editingHere || query === urlQuery) {
      setSearchEdit(null)
      return
    }
    // Keep the input responsive while the hash router commits a replacement.
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params)
      if (query) next.set('q', query)
      else next.delete('q')
      setParams(next, { replace: true })
    }, 150)
    return () => window.clearTimeout(timer)
  }, [editingHere, params, query, searchEdit, setParams, urlQuery])

  function setQuery(value: string) {
    setSearchEdit({ path: pathname, key: locationKey, value })
  }
  const previousPath = useRef(pathname)
  const [chatVisited, setChatVisited] = useState(pathname === '/chat')
  useEffect(() => { if (pathname === '/chat') setChatVisited(true) }, [pathname])
  const health = useBackendHealth()
  const toggleTheme = useCallback(() => setDark((value) => !value), [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])
  const openPalette = useCallback(() => { setPaletteUsed(true); setPaletteOpen(true) }, [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim())
    try { localStorage.setItem('sdr-theme', dark ? 'dark' : 'light') } catch { /* Storage is optional. */ }
  }, [dark])

  const showToast = useCallback((msg: string, tone: ToastTone = 'success') => {
    window.clearTimeout(toastTimer.current)
    setToast({ msg, tone })
    toastTimer.current = window.setTimeout(() => setToast(null), 5000)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    document.title = `${NAV.find((item) => item.to === pathname)?.label ?? 'Page not found'} | Outreach`
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo({ top: 0 })
    main.current?.removeAttribute('data-skip-focus')
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return
      if (document.querySelector('dialog[open]:not(#command-palette)')) return
      event.preventDefault()
      setPaletteUsed(true)
      setPaletteOpen((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ToastIcon = toast ? toastIcons[toast.tone] : Info
  const reduceMotion = useReducedMotion()

  return (
    <div className="app-shell">
      <button className="button button--primary skip-link" onClick={() => { main.current?.setAttribute('data-skip-focus', ''); main.current?.focus() }}>Skip to main content</button>
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />
      {paletteUsed && (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onClose={closePalette} onToggleTheme={toggleTheme} dark={dark} />
        </Suspense>
      )}
      <div className="app-main">
        <Topbar dark={dark} onToggleTheme={toggleTheme} menuOpen={sidebarOpen} onOpenSidebar={() => setSidebarOpen(true)}
          onOpenPalette={openPalette} query={query} onQuery={setQuery} health={health} />
        <main ref={main} id="main-content" tabIndex={-1} className="workspace">
          {pathname !== '/chat' && <div key={pathname}>
            <RouteBoundary>
              <Suspense fallback={<LoadingState label="Loading page…" />}>
                <Routes>
                  <Route path="/" element={<Dashboard health={health ?? null} />} />
                  <Route path="/discover" element={<Discover />} />
                  <Route path="/campaigns" element={<Campaigns query={query} />} />
                  <Route path="/leads" element={<Leads query={query} onToast={showToast} />} />
                  <Route path="/drafts" element={<Drafts onToast={showToast} health={health} />} />
                  <Route path="/replies" element={<Replies />} />
                  <Route path="/about" element={<About />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </RouteBoundary>
          </div>}
          {(chatVisited || pathname === '/chat') && (
            <div hidden={pathname !== '/chat'}>
              <RouteBoundary>
                <Suspense fallback={<LoadingState label="Loading conversation…" />}>
                  <Chat onToast={showToast} />
                </Suspense>
              </RouteBoundary>
            </div>
          )}
        </main>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role={toast.tone === 'error' ? 'alert' : 'status'}
            variants={reduceMotion ? toastVariantsReduced : toastVariants}
            initial="hidden" animate="visible" exit="exit">
            <ToastIcon size={16} className={`tone-${toast.tone === 'error' ? 'danger' : toast.tone}`} aria-hidden="true" />
            <p>{toast.msg}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
