import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChampionCard } from '../components/ChampionCard.jsx'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'

const PAGE_SIZE = 24

export function Champions({ view, onViewChange }) {
  const request = useGameData('champion')
  const resultsRef = useRef(null)
  const { query, page: selectedPage } = view
  const searchTerm = query.trim().toLowerCase()
  const champions = Object.values(request.data ?? {})
    .filter((champion) => champion.name.toLowerCase().includes(searchTerm))
    .sort((left, right) => left.name.localeCompare(right.name, 'en'))

  const pageCount = Math.max(1, Math.ceil(champions.length / PAGE_SIZE))
  const page = Math.min(selectedPage, pageCount)
  const start = (page - 1) * PAGE_SIZE

  function search(text) {
    onViewChange({ query: text, page: 1 })
  }

  function changePage(nextPage) {
    onViewChange({ query, page: nextPage })
    resultsRef.current.focus({ preventScroll: true })
    resultsRef.current.scrollIntoView({ block: 'start' })
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl font-semibold sm:text-6xl">Champions</h1>
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <Link to="/champions/compare" className="inline-flex min-h-11 items-center rounded-md bg-accent px-3 text-slate-950 hover:bg-accent-soft">Champion Compare</Link>
          <Link to="/rift-quiz" className="inline-flex min-h-11 items-center rounded-md border border-accent/35 bg-panel px-3 text-accent-soft hover:bg-panel-hover">Play Rift Quiz</Link>
        </div>
      </header>
      <div className="my-8 max-w-md">
        <label htmlFor="champion-search" className="mb-2 block font-medium">Search by name</label>
        <input
          id="champion-search"
          type="search"
          placeholder="e.g. Ahri"
          value={query}
          onChange={(event) => search(event.target.value)}
          className="w-full rounded-lg border border-slate-500 bg-ink px-4 py-3"
        />
      </div>
      {request.data ? (
        <>
          <p ref={resultsRef} tabIndex={-1} className="mb-4 scroll-mt-4 text-slate-300" aria-live="polite">
            {champions.length ? `${champions.length} matching champions` : 'No champions match your search.'}
          </p>
          <ul className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {champions.slice(start, start + PAGE_SIZE).map((champion) => <ChampionCard key={champion.id} champion={champion} />)}
          </ul>
          {pageCount > 1 && (
            <nav aria-label="Champion pages" className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => changePage(page - 1)} disabled={page === 1} className="rounded-md border border-slate-500 px-4 py-2 enabled:hover:bg-slate-700 disabled:opacity-50">Previous</button>
              <span role="status" className="text-slate-300">Page {page} of {pageCount}</span>
              <button type="button" onClick={() => changePage(page + 1)} disabled={page === pageCount} className="rounded-md border border-slate-500 px-4 py-2 enabled:hover:bg-slate-700 disabled:opacity-50">Next</button>
            </nav>
          )}
        </>
      ) : <DataStatus {...request} />}
    </section>
  )
}
