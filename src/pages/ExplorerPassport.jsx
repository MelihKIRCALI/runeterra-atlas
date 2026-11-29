import { Link } from 'react-router-dom'
import { hasStamp, landmarks } from '../services/exploration.js'
import { regions } from './regions.js'

export function ExplorerPassport({ passport }) {
  const stampCount = regions.filter(({ id }) => hasStamp(passport[id])).length

  return (
    <section className="mx-auto max-w-6xl px-4 py-9 sm:px-8 sm:py-14">
      <Link to="/" className="inline-flex min-h-9 items-center text-sm font-semibold text-accent hover:underline">← Runeterra map</Link>
      <header className="mt-3 rounded-2xl border border-accent/30 bg-panel p-5 sm:p-8">
        <h1 className="font-serif text-4xl font-semibold text-accent-soft sm:text-6xl">Explorer’s Passport</h1>
        <p className="mt-3 max-w-xl text-slate-200">Visit a region, discover its landmark, and open a featured champion’s profile to earn a stamp. A completed trail also stamps its destination.</p>
        <p className="mt-5 font-semibold text-accent">{stampCount} / {regions.length} region stamps</p>
        <progress aria-label="Region stamps" value={stampCount} max={regions.length} className="mt-2 block h-2 w-full max-w-md accent-accent" />
        <Link to="/trails" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-bold text-slate-950 hover:bg-accent-soft">Play Runeterra Trails</Link>
      </header>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {regions.map(({ id, name }) => {
          const entry = passport[id]
          const stamped = hasStamp(entry)
          return (
            <li key={id} className="overflow-hidden rounded-xl border border-accent/25 bg-panel">
              <div className="relative isolate flex min-h-28 items-end justify-between gap-3 bg-ink p-4">
                <img src={`/atlas/${id}.jpg`} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
                <span className="absolute inset-0 -z-10 bg-linear-to-t from-slate-950 via-slate-950/45 to-transparent" />
                <h2 className="font-serif text-xl font-semibold text-white">{name}</h2>
                {stamped && <span className="rounded border border-amber-300/60 bg-slate-950/90 px-2 py-1 text-xs font-bold text-amber-200">Stamped</span>}
              </div>
              <ul className="space-y-1 px-4 pt-3 text-sm text-slate-200">
                <li>{entry?.visit ? '✓' : '○'} Visit the region</li>
                <li>{entry?.landmark ? '✓' : '○'} Discover {landmarks[id]}</li>
                <li>{entry?.profile ? '✓' : '○'} Open a featured champion</li>
                {entry?.trail && <li className="text-accent-soft">✓ Trail destination reached</li>}
              </ul>
              <Link to={`/?region=${id}`} className="mx-4 my-2 inline-flex min-h-10 items-center text-sm font-semibold text-accent underline underline-offset-4">Explore {name}</Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
