import { Link, NavLink } from 'react-router-dom'

const navigation = [
  ['/', 'Home'],
  ['/champions', 'Champions'],
  ['/items', 'Items'],
  ['/summoner-spells', 'Summoner Spells'],
  ['/esports', 'Esports'],
]

export function SiteHeader() {
  return (
    <header className="border-b border-accent/15 bg-ink/95">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8 lg:py-4">
        <Link to="/" aria-label="Runeterra Atlas home" className="inline-flex items-center gap-3.5 font-serif text-xl font-semibold tracking-wide text-accent">
          <span className="atlas-mark" aria-hidden="true" />
          Runeterra Atlas
        </Link>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium sm:gap-x-6">
          {navigation.map(([path, title]) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) =>
              `border-b py-1.5 ${isActive ? 'border-accent text-accent' : 'border-transparent text-slate-300 hover:text-white'}`
            }>{title}</NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}
