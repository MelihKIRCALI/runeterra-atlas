import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { championRegion, regionById, shortestTrail, trailMapPosition, trailMissions, trailNeighbors } from '../services/exploration.js'

const button = 'inline-flex min-h-11 items-center justify-center rounded-md border border-accent/35 px-4 text-sm font-semibold text-accent-soft hover:bg-panel-hover'

function TrailMap({ path }) {
  const points = path.map(trailMapPosition).filter(Boolean).map((position) => position.map(parseFloat))
    .filter(([x, y], index, positions) => index === 0 || x !== positions[index - 1][0] || y !== positions[index - 1][1])
  return (
    <figure className="overflow-hidden rounded-xl border border-accent/30 bg-ink">
      <div className="relative aspect-[3/2]">
        <img src="/atlas/runeterra-map.webp" alt="Map of Runeterra" className="absolute size-full object-cover brightness-75" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-visible text-amber-200">
          <polyline points={points.map((point) => point.join(',')).join(' ')} fill="none" stroke="#17130d" strokeWidth="5" vectorEffect="non-scaling-stroke" />
          <polyline points={points.map((point) => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map(([x, y], index) => (
          <span aria-hidden="true" key={index} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute size-3 -translate-1/2 rounded-full border-2 border-amber-200 ${index === points.length - 1 ? 'bg-amber-200 shadow-[0_0_12px_#fde68a]' : 'bg-slate-900'}`} />
        ))}
      </div>
      <figcaption className="px-4 py-3 text-sm text-slate-300">Your route across mapped regions. The trail log also tracks the twin cities and realms beyond the map.</figcaption>
    </figure>
  )
}

export function RuneterraTrails({ onDiscover }) {
  const request = useGameData('champion')
  const [mission, setMission] = useState(0)
  const [path, setPath] = useState([trailMissions[0][0]])
  const champions = request.data
  const [start, goal] = trailMissions[mission]
  const current = path.at(-1)
  const region = regionById[current]
  const endRegion = championRegion[goal]
  const moves = path.length - 1
  const finished = current === goal
  const best = shortestTrail(start, goal)
  const name = (id) => regionById[id]?.name ?? champions?.[id]?.name ?? id

  function changeMission(index) {
    setMission(index)
    setPath([trailMissions[index][0]])
  }

  function follow(next) {
    if (finished || !trailNeighbors(current).includes(next)) return
    setPath([...path, next])
    if (next === goal) onDiscover(endRegion, 'trail')
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-9 sm:px-8 sm:py-14">
      <Link to="/" className="inline-flex min-h-9 items-center text-sm font-semibold text-accent hover:underline">← Runeterra map</Link>
      <header className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold sm:text-6xl">Runeterra Trails</h1>
          <p className="mt-3 max-w-xl text-slate-300">Follow links between champions and regions. Reach your destination in as few moves as you can.</p>
        </div>
        <label className="grid gap-1 text-sm font-semibold text-accent-soft">
          Choose a trail
          <select value={mission} onChange={(event) => changeMission(Number(event.target.value))} className="min-h-11 rounded-md border border-white/25 bg-ink px-3 text-base">
            {trailMissions.map(([from, to], index) => <option key={from} value={index}>{name(from)} → {name(to)}</option>)}
          </select>
        </label>
      </header>

      {request.loading || request.error ? <DataStatus {...request} /> : (
        <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
          <TrailMap path={path} />
          <section className="min-w-0 rounded-xl border border-accent/25 bg-panel p-4 sm:p-5">
            <p aria-live="polite" className="text-sm font-semibold text-accent">Destination · {name(goal)} · {moves} {moves === 1 ? 'move' : 'moves'}</p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-accent-soft">{finished ? 'Trail complete' : name(current)}</h2>
            {finished ? (
              <>
                <p className="mt-3 text-slate-200">You reached {name(goal)} in {moves} moves. The shortest route takes {best.length - 1}.</p>
                <p className="mt-2 text-sm text-slate-300">Shortest route · {best.map(name).join(' → ')}</p>
                <Link to="/passport" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-bold text-slate-950 hover:bg-accent-soft">View {regionById[endRegion].name} stamp</Link>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-slate-300">{region?.description ?? champions[current]?.title}</p>
                <ul className="mt-4 grid gap-2 min-[420px]:grid-cols-2" aria-label="Available trail links">
                  {trailNeighbors(current).map((id) => {
                    const champion = champions[id]
                    return (
                      <li key={id}>
                        <button type="button" onClick={() => follow(id)} className="flex min-h-12 w-full items-center gap-2 rounded-md border border-white/15 bg-ink p-2 text-left text-sm font-semibold hover:border-accent hover:bg-panel-hover">
                          <img src={champion ? gameImage('champion', champion.image.full) : `/atlas/${id}.jpg`} alt="" width="34" height="34" className="size-8 shrink-0 rounded object-cover" />
                          {name(id)} <span aria-hidden="true" className="ml-auto text-accent">→</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
            <ol aria-label="Your trail" className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/15 pt-3 text-sm text-slate-300">
              {path.map((id, index) => <li key={index}>{index > 0 && <span aria-hidden="true" className="mr-2 text-accent">→</span>}{name(id)}</li>)}
            </ol>
            <button type="button" onClick={() => changeMission(mission)} className={`mt-4 ${button}`}>Restart trail</button>
          </section>
        </div>
      )}
    </section>
  )
}
