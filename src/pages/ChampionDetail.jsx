import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { championSplash, gameImage } from '../services/dataDragon.js'
import { championRegion, regionById } from '../services/exploration.js'

export function ChampionDetail({ onDiscover }) {
  const { championId } = useParams()
  return <ChampionProfile key={championId} championId={championId} onDiscover={onDiscover} />
}

function ChampionProfile({ championId, onDiscover }) {
  const request = useGameData(`champion/${encodeURIComponent(championId)}`)
  const champion = request.data?.[championId]
  const abilities = champion && [champion.passive, ...champion.spells]
  const region = champion && regionById[championRegion[champion.id]]

  useEffect(() => {
    if (region) onDiscover(region.id, 'profile')
  }, [region, onDiscover])

  return (
    <article className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-accent underline-offset-4">
        <Link to="/champions" className="underline">All champions</Link>
        {region && <Link to={`/?region=${region.id}`} className="underline">Explore {region.name}</Link>}
      </div>
      {champion ? (
        <>
          <header className="relative isolate mt-6 flex min-h-80 items-end overflow-hidden rounded-2xl bg-[#1a2b3d]">
            <img src={championSplash(champion.id)} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_30%]" />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-slate-950 via-slate-950/45 to-transparent" />
            <div className="p-6 sm:p-9">
              <p className="text-sm font-semibold text-accent">{champion.tags.join(' · ')}</p>
              <h1 className="mt-2 font-serif text-5xl font-semibold sm:text-7xl">{champion.name}</h1>
              <p className="mt-2 text-lg text-slate-200">{champion.title}</p>
            </div>
          </header>
          <section className="mt-10 max-w-3xl">
            <h2 className="font-serif text-3xl">Biography</h2>
            <p className="mt-3 leading-relaxed text-slate-300">{champion.lore}</p>
          </section>
          <section className="mt-10">
            <h2 className="font-serif text-3xl">Abilities</h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {abilities.map((ability, index) => (
                <li key={`${index}-${ability.name}`} className="flex items-start gap-4 rounded-xl border border-white/10 bg-panel p-4">
                  <img alt="" src={gameImage(index === 0 ? 'passive' : 'spell', ability.image.full)} width="48" height="48" className="rounded-md" />
                  <div>
                    <h3 className="font-semibold">{['Passive', 'Q', 'W', 'E', 'R'][index]} · {ability.name}</h3>
                    <p className="mt-1 leading-relaxed text-slate-300">{ability.description.replace(/<br\s*\/?\s*>/gi, ' ').replace(/<[^>]+>/g, '')}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : <DataStatus {...request} error={request.error ?? 'This champion could not be found.'} />}
    </article>
  )
}
