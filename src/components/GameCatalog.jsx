import { useState } from 'react'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { DataStatus } from './DataStatus.jsx'

const PAGE_SIZE = 24

export function GameCatalog({ title, description, resource, imageGroup, getEntries, children }) {
  const request = useGameData(resource)
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const searchTerm = search.trim().toLowerCase()
  const entries = request.data
    ? getEntries(request.data)
      .filter((entry) => entry.name.toLowerCase().includes(searchTerm))
      .sort((left, right) => left.name.localeCompare(right.name, 'en'))
    : []

  function updateSearch(event) {
    setSearch(event.target.value)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="font-serif text-5xl font-semibold sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-slate-300">{description}</p>
      {children}
      <div className="my-8 max-w-md">
        <label htmlFor="catalog-search" className="mb-2 block font-medium">Search by name</label>
        <input
          id="catalog-search"
          type="search"
          value={search}
          onChange={updateSearch}
          className="w-full rounded-lg border border-slate-500 bg-ink px-4 py-3"
        />
      </div>
      {request.data ? (
        <>
          <p className="mb-4 text-slate-300" aria-live="polite">
            {entries.length ? `Showing ${Math.min(visibleCount, entries.length)} of ${entries.length}` : 'No results match your search.'}
          </p>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {entries.slice(0, visibleCount).map((entry) => (
              <li key={entry.id} className="flex items-start gap-4 rounded-xl border border-white/10 bg-panel p-4">
                <img
                  src={gameImage(imageGroup, entry.image)}
                  alt=""
                  width="48"
                  height="48"
                  loading="lazy"
                  className="shrink-0 rounded-md bg-slate-900"
                />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-accent-soft">{entry.name}</h2>
                  <p className="mt-1 text-sm font-medium text-slate-400">{entry.metadata}</p>
                  {entry.description && <p className="mt-2 text-slate-200">{entry.description}</p>}
                </div>
              </li>
            ))}
          </ul>
          {entries.length > visibleCount && (
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              className="mt-8 rounded-md border border-slate-500 px-4 py-2 hover:bg-slate-700"
            >
              Load more
            </button>
          )}
        </>
      ) : <DataStatus {...request} />}
    </section>
  )
}
