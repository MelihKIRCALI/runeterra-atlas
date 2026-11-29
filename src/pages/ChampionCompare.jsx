import { Link, useSearchParams } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { championSplash, gameImage } from '../services/dataDragon.js'

const stats = [
  ['hp', 'Health'], ['armor', 'Armor'], ['attackdamage', 'Attack damage'],
  ['movespeed', 'Move speed'], ['spellblock', 'Magic resistance'], ['attackrange', 'Attack range'],
]
const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

function CompareCard({ champion, other, champions, side, onChange }) {
  const name = `${side} champion`
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-accent/30 bg-panel">
      <div className="p-3 sm:p-4">
        <label htmlFor={`compare-${side}`} className="mb-1.5 block text-sm font-semibold capitalize text-accent-soft">{name}</label>
        <select
          id={`compare-${side}`}
          value={champion.id}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 w-full rounded-md border border-white/25 bg-ink px-2 text-base"
        >
          {champions.map(({ id, name }) => <option key={id} value={id} disabled={id === other.id}>{name}</option>)}
        </select>
      </div>
      <div className="relative isolate flex min-h-44 items-end bg-ink sm:min-h-64">
        <img key={champion.id} src={championSplash(champion.id)} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_30%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-slate-950 via-slate-950/60 to-transparent" />
        <div className="w-full p-3 sm:p-5">
          <img src={gameImage('champion', champion.image.full)} alt="" width="36" height="36" className="mb-2 size-9 rounded-md border border-white/30" />
          <h2 className="break-words font-serif text-xl font-semibold sm:text-4xl">{champion.name}</h2>
          <p className="mt-1 text-xs text-accent-soft sm:text-sm">{champion.tags.join(' · ')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 p-3 sm:p-4">
        <Link to={`/esports/draft?pick=${encodeURIComponent(champion.id)}`} aria-label={`Add ${champion.name} to Draft`} className="inline-flex min-h-11 items-center rounded-md bg-accent px-2.5 text-xs font-bold text-slate-950 hover:bg-accent-soft sm:text-sm">
          Add to Draft
        </Link>
        <Link to={`/champions/${champion.id}`} aria-label={`View ${champion.name} profile`} className="inline-flex min-h-11 items-center rounded-md border border-white/20 px-2.5 text-xs font-semibold hover:bg-white/10 sm:text-sm">
          Profile
        </Link>
      </div>
    </section>
  )
}

export function ChampionCompare() {
  const request = useGameData('champion')
  const [params, setParams] = useSearchParams()
  const champions = Object.values(request.data ?? {}).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const first = champions.find(({ id }) => id === params.get('a')) ?? request.data?.Ashe ?? champions[0]
  const requestedSecond = champions.find(({ id }) => id === params.get('b')) ?? request.data?.Jinx
  const second = requestedSecond && requestedSecond.id !== first?.id
    ? requestedSecond
    : champions.find((champion) => champion.id !== first?.id)

  function choose(left, right) {
    setParams({ a: left, b: right }, { replace: true, preventScrollReset: true })
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-9 sm:px-8 sm:py-14">
      <Link to="/champions" className="inline-flex min-h-9 items-center text-sm font-semibold text-accent hover:underline">← Champions</Link>
      <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-6xl">Champion Compare</h1>
      <p className="mt-3 text-slate-300">Compare level-one stats, then take either champion into Draft Lab.</p>
      {request.loading || request.error ? <DataStatus {...request} /> : first && second ? (
        <>
          <div className="mt-6 grid grid-cols-2 items-start gap-2 sm:gap-4">
            <CompareCard side="first" champion={first} other={second} champions={champions} onChange={(id) => choose(id, second.id)} />
            <CompareCard side="second" champion={second} other={first} champions={champions} onChange={(id) => choose(first.id, id)} />
          </div>
          <div className="mt-5 overflow-hidden rounded-xl border border-accent/25 bg-ink/90">
            <table className="w-full table-fixed border-collapse text-sm sm:text-base">
              <caption className="px-3 pb-1 pt-4 text-left font-serif text-2xl font-semibold text-accent-soft sm:px-5">Base stats</caption>
              <thead className="text-slate-300">
                <tr>
                  <th scope="col" className="px-3 py-3 text-left sm:px-5">Stat</th>
                  <th scope="col" className="break-words px-2 py-3">{first.name}</th>
                  <th scope="col" className="break-words px-2 py-3">{second.name}</th>
                </tr>
              </thead>
              <tbody>
                {stats.map(([key, label]) => {
                  const left = first.stats[key]
                  const right = second.stats[key]
                  return (
                    <tr key={key} className="border-t border-white/10">
                      <th scope="row" className="px-3 py-3 text-left font-medium text-slate-200 sm:px-5">{label}</th>
                      {[left, right].map((value, index) => {
                        const higher = value > (index === 0 ? right : left)
                        return (
                          <td key={index} className={`px-2 py-3 text-center tabular-nums ${higher ? 'bg-accent/12 font-bold text-accent-soft' : ''}`}>
                            {numberFormat.format(value)}{higher && <span className="sr-only"> (higher)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : <p className="mt-6 text-slate-300">At least two champions are needed to compare stats.</p>}
    </section>
  )
}
