import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { RouteViewport } from './components/RouteViewport.jsx'
import { SiteFooter } from './components/SiteFooter.jsx'
import { SiteHeader } from './components/SiteHeader.jsx'
import { ChampionDetail } from './pages/ChampionDetail.jsx'
import { ChampionCompare } from './pages/ChampionCompare.jsx'
import { Champions } from './pages/Champions.jsx'
import { Esports } from './pages/Esports.jsx'
import { ExplorerPassport } from './pages/ExplorerPassport.jsx'
import { Home } from './pages/Home.jsx'
import { Items, SummonerSpells } from './pages/GameCatalogs.jsx'
import { regions } from './pages/regions.js'
import { passportKey, readPassport } from './services/exploration.js'

const REGION_STORAGE_KEY = 'runeterra-atlas-region'
const DraftLab = lazy(() => import('./pages/DraftLab.jsx').then(({ DraftLab }) => ({ default: DraftLab })))
const MinionRush = lazy(() => import('./pages/MinionRush.jsx').then(({ MinionRush }) => ({ default: MinionRush })))
const RiftQuiz = lazy(() => import('./pages/RiftQuiz.jsx').then(({ RiftQuiz }) => ({ default: RiftQuiz })))
const RuneterraTrails = lazy(() => import('./pages/RuneterraTrails.jsx').then(({ RuneterraTrails }) => ({ default: RuneterraTrails })))
const ZaunBlackMarket = lazy(() => import('./pages/ZaunBlackMarket.jsx').then(({ ZaunBlackMarket }) => ({ default: ZaunBlackMarket })))

function App() {
  const [championList, setChampionList] = useState({ query: '', page: 1 })
  const [draft, setDraft] = useState(null)
  const [passport, setPassport] = useState(readPassport)
  const { pathname } = useLocation()
  const [params, setParams] = useSearchParams()
  const requestedRegion = pathname === '/' && regions.find(({ id }) => id === params.get('region'))
  const [savedRegion, setSavedRegion] = useState(() => {
    try {
      const storedRegion = localStorage.getItem(REGION_STORAGE_KEY)
      const regionId = storedRegion === 'piltover-zaun' ? 'piltover' : storedRegion
      return regions.find((region) => region.id === regionId) ?? regions[0]
    } catch {
      return regions[0]
    }
  })
  const activeRegion = requestedRegion || savedRegion

  const recordDiscovery = useCallback((id, field) => {
    setPassport((previous) => previous[id]?.[field]
      ? previous
      : { ...previous, [id]: { ...previous[id], [field]: true } })
  }, [])

  useEffect(() => {
    try {
      const stored = readPassport()
      for (const [id, progress] of Object.entries(passport)) {
        stored[id] = { ...stored[id], ...progress }
      }
      localStorage.setItem(passportKey, JSON.stringify(stored))
    } catch {
      // Progress still works during this visit.
    }
  }, [passport])

  function selectRegion(region) {
    setSavedRegion(region)
    if (params.has('region')) {
      const next = new URLSearchParams(params)
      next.delete('region')
      setParams(next, { replace: true })
    }
    try {
      localStorage.setItem(REGION_STORAGE_KEY, region.id)
    } catch {
      // The theme still works for the current visit if storage is unavailable.
    }
  }

  return (
    <div
      data-region={activeRegion.palette}
      style={{ '--region-backdrop': `url("/atlas/${activeRegion.id}.jpg")` }}
      className="atlas-shell flex min-h-screen flex-col"
    >
      <SiteHeader />

      <RouteViewport />
      <main id="main-content" className="grow">
        <Suspense fallback={<p role="status" className="mx-auto max-w-7xl px-5 py-12 text-slate-300">Loading page…</p>}>
          <Routes>
          <Route index element={<Home region={activeRegion} onRegionChange={selectRegion} passport={passport} onDiscover={recordDiscovery} />} />
          <Route path="champions" element={<Champions view={championList} onViewChange={setChampionList} />} />
          <Route path="champions/compare" element={<ChampionCompare />} />
          <Route path="champions/:championId" element={<ChampionDetail onDiscover={recordDiscovery} />} />
          <Route path="trails" element={<RuneterraTrails onDiscover={recordDiscovery} />} />
          <Route path="passport" element={<ExplorerPassport passport={passport} />} />
          <Route path="rift-quiz" element={<RiftQuiz />} />
          <Route path="minion-rush" element={<MinionRush />} />
          <Route path="items" element={<Items />} />
          <Route path="items/black-market" element={<ZaunBlackMarket />} />
          <Route path="summoner-spells" element={<SummonerSpells />} />
          <Route path="esports" element={<Esports />} />
          <Route path="esports/draft" element={<DraftLab draft={draft} onDraftChange={setDraft} />} />
          <Route path="*" element={
            <section className="mx-auto max-w-7xl space-y-5 px-5 py-16 sm:px-8">
              <h1 className="font-serif text-4xl">Page not found</h1>
              <Link to="/" className="text-accent underline">Back to home</Link>
            </section>
          } />
          </Routes>
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  )
}

export default App
