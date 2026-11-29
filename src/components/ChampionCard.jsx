import { Link } from 'react-router-dom'
import { gameImage } from '../services/dataDragon.js'

export function ChampionCard({ champion }) {
  return (
    <li>
      <Link to={`/champions/${champion.id}`} className="block h-full rounded-xl border border-white/10 bg-panel p-4 transition hover:border-accent/60 hover:bg-panel-hover">
        <img src={gameImage('champion', champion.image.full)} alt="" width="64" height="64" loading="lazy" className="mb-4 rounded-lg bg-slate-900" />
        <h2 className="font-serif text-xl font-semibold text-accent-soft">{champion.name}</h2>
        <p className="mt-1 text-sm text-slate-300">{champion.title}</p>
        <p className="mt-3 text-sm text-slate-400">{champion.tags.join(' · ')}</p>
      </Link>
    </li>
  )
}
