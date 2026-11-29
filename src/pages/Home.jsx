import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AtlasChallenge } from '../components/AtlasChallenge.jsx'
import { AtlasMap } from '../components/AtlasMap.jsx'
import { DataStatus } from '../components/DataStatus.jsx'
import { PoroInvasion } from '../components/PoroInvasion.jsx'
import { RegionCompanion } from '../components/RegionCompanion.jsx'
import { companions } from '../components/companions.js'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { hasStamp, landmarks, trailMapPosition } from '../services/exploration.js'
import { regions } from './regions.js'

const mappedRegions = regions.filter((entry) => !entry.realm)
const otherRealms = regions.filter((entry) => entry.realm)

const activities = [
  { title: 'Runeterra Trails', to: '/trails', image: '/atlas/runeterra-map.webp', description: 'Follow links between champions and regions to find the shortest route.' },
  { title: 'Explorer’s Passport', to: '/passport', image: '/atlas/freljord.jpg', description: 'Discover landmarks and collect all 13 region stamps.' },
  { title: 'Draft Arena', to: '/esports/draft', image: '/atlas/noxus.jpg', description: 'Draft two teams, battle with them and replay the deciding moves.' },
  { title: 'Atlas Challenge', to: '#atlas-challenge', image: '/atlas/shurima.jpg', description: 'Study five landscapes and pick their regions on the map.' },
  { title: 'Rift Quiz', to: '/rift-quiz', image: '/atlas/ionia.jpg', description: 'Guess the champion from a hint about their abilities or lore.' },
  { title: 'Zaun Black Market', to: '/items/black-market', image: '/atlas/zaun.jpg', description: 'Build for three contracts with limited gold and item slots.' },
  { title: 'Minion Rush', to: '/minion-rush', image: '/atlas/demacia.jpg', description: 'Pick a champion, clear minion waves, and buy upgrades with your gold.' },
]

function ActivityCard({ activity, stampCount }) {
  const isAnchor = activity.to.startsWith('#')
  const EntryLink = isAnchor ? 'a' : Link
  const destination = isAnchor ? { href: activity.to } : { to: activity.to }

  return (
    <li className="min-w-0">
      <EntryLink
        {...destination}
        className="group flex h-full min-w-0 items-stretch overflow-hidden rounded-xl border border-accent/20 bg-panel transition-colors hover:border-accent/60 hover:bg-panel-hover"
      >
        <div aria-hidden="true" className="relative w-20 shrink-0 bg-ink sm:w-24">
          <img src={activity.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-l from-black/45 to-transparent" />
        </div>
        <div className="flex min-w-0 grow flex-col justify-center gap-1 p-3 sm:p-4">
          <h3 className="font-serif text-lg leading-tight font-semibold text-accent-soft">{activity.title}</h3>
          <p className="text-sm leading-snug text-slate-300">{activity.description}</p>
          {activity.to === '/passport' && (
            <p className="mt-1 text-xs font-semibold text-accent">{stampCount} / {regions.length} stamps collected</p>
          )}
        </div>
        <span aria-hidden="true" className="self-center pr-3 text-lg text-accent sm:pr-4">→</span>
      </EntryLink>
    </li>
  )
}

export function Home({ region, onRegionChange, passport, onDiscover }) {
  const roster = useGameData('champion')
  const champions = region.championIds.map((id) => roster.data?.[id]).filter(Boolean)
  const pairedRegionId = region.sharedPin ?? (region.pinName ? 'zaun' : null)
  const pairedRegion = regions.find((entry) => entry.id === pairedRegionId)
  const progress = passport[region.id]
  const position = trailMapPosition(region.id)
  const stampCount = regions.filter(({ id }) => hasStamp(passport[id])).length
  const regionStrip = useRef(null)

  useEffect(() => onDiscover(region.id, 'visit'), [region.id, onDiscover])

  useEffect(() => {
    const strip = regionStrip.current
    const current = strip?.querySelector('[aria-pressed="true"]')
    if (!current || !strip.clientWidth) return
    const buttonBounds = current.getBoundingClientRect()
    const stripBounds = strip.getBoundingClientRect()
    if (buttonBounds.right > stripBounds.right || buttonBounds.left < stripBounds.left) {
      strip.scrollLeft += buttonBounds.left - stripBounds.left - (strip.clientWidth - buttonBounds.width) / 2
    }
  }, [region.id])

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-5 sm:mb-8">
        <div>
          <h1 className="font-serif text-5xl leading-none font-medium tracking-tight sm:text-7xl">
            Explore <span className="text-accent italic">Runeterra</span>
          </h1>
          <p className="mt-3 max-w-xl text-slate-300">Runeterra is the world of League of Legends. Pick a spot on the map to explore its regions, landmarks, and champions.</p>
        </div>
        <div className="w-full sm:w-56">
          <label htmlFor="atlas-region" className="mb-1.5 block text-sm font-semibold text-accent-soft">Region</label>
          <div className="relative">
            <select
              id="atlas-region"
              value={region.id}
              onChange={(event) => onRegionChange(regions.find((entry) => entry.id === event.target.value))}
              className="min-h-11 w-full appearance-none rounded-md border border-accent/40 bg-panel px-3 pr-9 text-base"
            >
              <optgroup label="Mapped regions">
                {mappedRegions.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </optgroup>
              <optgroup label="Other realms">
                {otherRealms.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
              </optgroup>
            </select>
            <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 size-2 rotate-45 border-r border-b border-accent" />
          </div>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.4fr)]">
        <figure className="overflow-hidden rounded-lg border border-accent/25 bg-panel">
          <AtlasMap selectedId={region.sharedPin ?? region.id} onSelect={onRegionChange} priority="high">
            {position && !progress?.landmark && (
              <button
                type="button"
                aria-label={`Discover ${landmarks[region.id]}`}
                title={`Discover ${landmarks[region.id]}`}
                style={{ left: `calc(${position[0]} - 1.65rem)`, top: `calc(${position[1]} - 1.25rem)` }}
                onClick={() => onDiscover(region.id, 'landmark')}
                className="absolute z-20 grid size-7 -translate-1/2 place-items-center rounded-full border border-amber-200 bg-slate-950 text-amber-200 shadow-[0_0_11px_#f8ca6a80] hover:bg-amber-200 hover:text-slate-950 sm:size-9"
              >
                <span aria-hidden="true">✦</span>
              </button>
            )}
          </AtlasMap>
          <div className="border-t border-white/10 bg-ink px-3 pt-2 sm:hidden">
            <p id="map-region-list" className="text-xs font-semibold text-accent-soft">Browse regions</p>
            <ul ref={regionStrip} aria-labelledby="map-region-list" className="flex gap-1.5 overflow-x-auto px-0.5 py-2">
              {regions.map((entry) => (
                <li key={entry.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={entry.id === region.id}
                    onClick={() => onRegionChange(entry)}
                    className="min-h-11 rounded-md border border-accent/25 px-3 text-sm font-semibold text-slate-200 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-slate-950"
                  >{entry.name}</button>
                </li>
              ))}
            </ul>
          </div>
          <figcaption className="flex items-center justify-between gap-3 border-t border-white/10 bg-ink px-4 py-3 text-xs text-slate-300 sm:text-sm">
            <span>Map of Runeterra</span>
            <a href="https://map.leagueoflegends.com/en_US" className="text-accent underline underline-offset-4 hover:text-accent-soft">Riot Games map</a>
          </figcaption>
        </figure>

        <div className="min-w-0">
          <article className="overflow-hidden rounded-lg border border-accent/25 bg-panel" aria-labelledby="region-title">
            <div className="relative aspect-video overflow-hidden">
              <img
                key={region.id}
                src={`/atlas/${region.id}.jpg`}
                alt={region.imageAlt}
                className="atlas-image-reveal h-full w-full origin-right object-cover"
                style={{ scale: region.imageZoom }}
              />
              {region.id === 'freljord' && <PoroInvasion />}
            </div>
            <div className="p-5 sm:p-6">
              <div aria-live="polite">
                <h2 id="region-title" className="font-serif text-3xl text-accent sm:text-4xl">{region.name}</h2>
                <p className="mt-3 leading-relaxed text-slate-200">{region.description}</p>
                <p className="mt-3 text-sm font-semibold text-accent-soft">
                  {hasStamp(progress) ? '✓ Passport stamped' : progress?.landmark ? `✓ ${landmarks[region.id]} discovered` : position ? 'Find the gold star on the map to discover this landmark.' : 'Find the landmark below to log this realm.'}
                </p>
              </div>
              {!position && !progress?.landmark && (
                <button type="button" onClick={() => onDiscover(region.id, 'landmark')} className="mt-2 min-h-11 rounded-md border border-accent/35 px-3 text-sm font-semibold text-accent-soft hover:bg-panel-hover">
                  Discover {landmarks[region.id]}
                </button>
              )}
              <section aria-labelledby="featured-champions" className="mt-5 border-t border-accent/20 pt-4">
                <h3 id="featured-champions" className="text-sm font-semibold text-accent-soft">Featured champions</h3>
                {roster.data ? (
                  <ul className="mt-3 grid grid-cols-4 gap-1.5">
                    {champions.map((champion) => (
                      <li key={champion.id} className="min-w-0">
                        <Link
                          to={`/champions/${champion.id}`}
                          title={champion.name}
                          className="flex flex-col items-center gap-1.5 rounded-md py-1.5 text-xs text-accent-soft transition hover:bg-panel-hover hover:text-white"
                        >
                          <img
                            src={gameImage('champion', champion.image.full)}
                            alt=""
                            width="48"
                            height="48"
                            className="size-10 rounded border border-accent/35 bg-ink sm:size-12"
                          />
                          <span className="max-w-full truncate">{champion.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : <DataStatus {...roster} />}
              </section>
              {pairedRegion && (
                <button type="button" onClick={() => onRegionChange(pairedRegion)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent-soft underline underline-offset-4">
                  Explore {pairedRegion.name}
                </button>
              )}
            </div>
          </article>
          <RegionCompanion key={region.id} champion={companions[region.id]} />
        </div>
      </div>

      <section id="play-explore" aria-labelledby="play-explore-title" className="mt-10 sm:mt-14">
        <h2 id="play-explore-title" className="font-serif text-3xl font-semibold text-accent-soft sm:text-4xl">Play &amp; Explore</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => <ActivityCard key={activity.to} activity={activity} stampCount={stampCount} />)}
        </ul>
      </section>

      <AtlasChallenge roster={roster.data} />
    </section>
  )
}
