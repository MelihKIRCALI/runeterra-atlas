import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage, isRiftShopItem } from '../services/dataDragon.js'

const briefs = [
  {
    title: 'Break the frontline', champion: 'Jinx', budget: 3500,
    description: 'Two tanks are blocking your shots. Buy a build that cuts through armor and keeps your attacks coming.',
    goals: [['ArmorPenetration', 'Armor penetration'], ['AttackSpeed', 'Attack speed']],
  },
  {
    title: 'Survive the dive', champion: 'Lux', budget: 3200,
    description: 'Physical damage dealers are diving past your frontline. Buy armor and enough ability power to keep fighting back.',
    goals: [['Armor', 'Armor'], ['SpellDamage', 'Ability power']],
  },
  {
    title: 'Hold the line', champion: 'Braum', budget: 3000,
    description: 'An enemy mage is zoning your team. Pick up magic resistance and health so you can hold the next fight.',
    goals: [['SpellBlock', 'Magic resistance'], ['Health', 'Health']],
  },
]

const gold = new Intl.NumberFormat('en')
const smallButton = 'min-h-11 rounded-md border border-emerald-200/30 px-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-950 disabled:opacity-45'
const primary = 'min-h-11 rounded-md bg-emerald-200 px-4 text-sm font-bold text-emerald-950 hover:bg-emerald-100 disabled:opacity-45'
const slots = 3

function marketItems(data) {
  const names = new Set()
  return Object.entries(data ?? {}).filter(([, item]) => isRiftShopItem(item) && item.gold.total > 0 && !item.tags.includes('Consumable'))
    .sort(([left], [right]) => Number(left) - Number(right))
    .flatMap(([id, item]) => {
      if (names.has(item.name)) return []
      names.add(item.name)
      return [{ ...item, id }]
    })
}

export function ZaunBlackMarket() {
  const request = useGameData('item')
  const [briefIndex, setBrief] = useState(0)
  const [cart, setCart] = useState([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const brief = briefs[briefIndex]
  const spent = cart.reduce((sum, item) => sum + item.gold.total, 0)
  const left = brief.budget - spent
  const term = query.trim().toLowerCase()
  const goals = brief.goals.map(([tag, label]) => ({ tag, label, item: cart.find((item) => item.tags.includes(tag)) }))
  const completed = goals.filter(({ item }) => item).length
  const relevant = cart.filter((item) => goals.some(({ tag }) => item.tags.includes(tag)))
  const relevantGold = relevant.reduce((sum, item) => sum + item.gold.total, 0)
  const upgraded = relevant.filter((item) => item.gold.total >= 1500 && item.from?.length)
  const markedComponent = cart.some((item) => upgraded.some((entry) => entry.from.includes(item.id)))
  const goldTarget = Math.ceil(brief.budget * 0.7)
  const grade = completed < goals.length ? 'Unranked'
    : upgraded.length && relevantGold >= goldTarget && relevant.length === cart.length && !markedComponent ? 'Gold'
    : upgraded.length || relevantGold >= goldTarget ? 'Silver'
    : 'Bronze'
  const items = marketItems(request.data)
    .filter((item) => item.name.toLowerCase().includes(term) && (!category || item.tags.includes(category)))
    .sort((a, b) => a.name.localeCompare(b.name))

  function reset(index) {
    setBrief(index)
    setCart([])
    setSubmitted(false)
    setQuery('')
    setCategory('')
  }

  function buy(item) {
    setCart((previous) => {
      const total = previous.reduce((sum, entry) => sum + entry.gold.total, item.gold.total)
      if (submitted || previous.length === slots || total > brief.budget || previous.some(({ id }) => id === item.id)) return previous
      return [...previous, item]
    })
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-9 sm:px-8 sm:py-14">
      <Link to="/items" className="inline-flex min-h-9 items-center text-sm font-semibold text-accent hover:underline">← Items</Link>
      <header className="relative isolate mt-3 overflow-hidden rounded-2xl border border-emerald-200/25 bg-emerald-950 p-5 sm:p-8">
        <img src="/atlas/zaun.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_38%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#071d19] via-[#071d19df] to-[#071d1950]" />
        <h1 className="font-serif text-4xl font-semibold text-emerald-100 sm:text-6xl">Zaun Black Market</h1>
        <p className="mt-3 text-slate-200">Build for the job. You have three slots and a fixed gold budget.</p>
      </header>

      {request.loading || request.error ? <DataStatus {...request} /> : (
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <section className="min-w-0 rounded-xl border border-emerald-200/25 bg-[#101e1b] p-4 sm:p-5" aria-labelledby="market-brief">
            <label className="grid gap-1 text-sm font-semibold text-emerald-100">
              Contract
              <select value={briefIndex} onChange={(event) => reset(Number(event.target.value))} className="min-h-11 w-full rounded-md border border-white/25 bg-[#091612] px-3 text-base">
                {briefs.map((entry, index) => <option key={entry.title} value={index}>{entry.title}</option>)}
              </select>
            </label>
            <h2 id="market-brief" className="mt-5 font-serif text-2xl font-semibold text-emerald-100">{brief.champion} · {brief.title}</h2>
            <p className="mt-2 text-sm text-slate-200">{brief.description}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Contract goals">
              {goals.map(({ tag, label, item }) => <li key={tag} className="rounded border border-emerald-200/25 bg-emerald-950/55 px-2 py-1 text-xs text-emerald-100">{item ? '✓ ' : '○ '}{label}</li>)}
            </ul>

            <div className="mt-5 border-t border-emerald-200/20 pt-4">
              <h3 className="font-serif text-xl font-semibold">Your build</h3>
              <p role="status" className="mt-1 text-sm text-emerald-200">{gold.format(left)} gold left · {cart.length} / {slots} slots</p>
              <ul className="mt-3 space-y-2">
                {cart.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 rounded-md bg-[#091612] p-2">
                    <img src={gameImage('item', item.image.full)} alt="" width="36" height="36" className="size-9 shrink-0 rounded" />
                    <span className="min-w-0 grow text-sm font-semibold">{item.name} <span className="block text-xs text-slate-300">{gold.format(item.gold.total)} gold</span></span>
                    {!submitted && <button type="button" onClick={() => setCart((previous) => previous.filter(({ id }) => id !== item.id))} aria-label={`Remove ${item.name}`} className={smallButton}>×</button>}
                  </li>
                ))}
                {!cart.length && <li className="text-sm text-slate-300">Choose items from the stall.</li>}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {submitted
                  ? <button type="button" onClick={() => reset(briefIndex)} className={primary}>Try again</button>
                  : <button type="button" disabled={!cart.length} onClick={() => setSubmitted(true)} className={primary}>Submit build</button>}
              </div>
            </div>

            {submitted && (
              <section className="mt-4 rounded-lg border border-emerald-200/30 bg-[#091612] p-4" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-xl font-semibold text-emerald-100">{completed === goals.length ? 'Contract complete' : 'Build evaluated'} · {completed} / {goals.length} goals</h3>
                  <span className={`rounded-md border border-current px-2.5 py-1 text-sm font-bold ${grade === 'Gold' ? 'text-amber-200' : grade === 'Bronze' ? 'text-orange-200' : 'text-slate-200'}`}>{grade}</span>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-slate-200">
                  {goals.map(({ tag, label, item }) => <li key={tag}>{label} · {item ? item.name : 'Missing from this build'}</li>)}
                </ul>
                <dl className="mt-3 space-y-1 border-t border-white/15 pt-3 text-sm text-slate-200">
                  <div className="flex flex-wrap justify-between gap-x-2"><dt>Budget used</dt><dd>{gold.format(spent)} spent · {gold.format(left)} left</dd></div>
                  <div className="flex flex-wrap justify-between gap-x-2"><dt>Build fit</dt><dd>{relevant.length} / {cart.length} items support a goal</dd></div>
                  <div className="flex flex-wrap justify-between gap-x-2"><dt>Gold spent on goals</dt><dd>{gold.format(relevantGold)} / {gold.format(goldTarget)} for Gold</dd></div>
                  <div className="flex flex-wrap justify-between gap-x-2"><dt>Upgraded goal items</dt><dd>{upgraded.length ? upgraded.map(({ name }) => name).join(', ') : 'None'}</dd></div>
                </dl>
                {markedComponent && <p className="mt-2 text-sm text-amber-200">Your build includes an upgraded item and one of its own components.</p>}
                <p className="mt-2 text-xs text-slate-300">Cover both goals for Bronze. Upgrade a goal item or spend at least 70% of the budget on goals for Silver. Gold needs both, with every item supporting a goal and no repeated recipe components.</p>
              </section>
            )}
          </section>

          <section className="min-w-0 rounded-xl border border-emerald-200/25 bg-[#101e1b] p-4 sm:p-5" aria-labelledby="market-stall">
            <h2 id="market-stall" className="font-serif text-2xl font-semibold text-emerald-100">Item stall</h2>
            <label className="mt-3 grid gap-1 text-sm font-semibold text-slate-200">
              Search items
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 w-full rounded-md border border-white/25 bg-[#091612] px-3 text-base" />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[[ '', 'All items'], ...brief.goals].map(([tag, label]) => (
                <button key={tag} type="button" aria-pressed={tag === category} onClick={() => setCategory(tag)} className={`${smallButton} aria-pressed:bg-emerald-200 aria-pressed:text-emerald-950`}>{label}</button>
              ))}
            </div>
            <ul className="mt-4 grid max-h-96 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {items.map((item) => {
                const selected = cart.some(({ id }) => id === item.id)
                const detail = selected ? 'In build' : item.gold.total > left ? 'Over budget' : cart.length === slots ? 'Build full' : ''
                return (
                  <li key={item.id} className="min-w-0">
                    <button type="button" onClick={() => buy(item)} disabled={Boolean(detail) || submitted} className="flex min-h-14 w-full items-center gap-2 rounded-md border border-white/15 bg-[#091612] p-2 text-left text-sm hover:border-emerald-200 disabled:opacity-65">
                      <img src={gameImage('item', item.image.full)} alt="" width="32" height="32" loading="lazy" className="size-8 shrink-0 rounded" />
                      <span className="min-w-0 break-words font-semibold">{item.name}<span className="block text-xs font-normal text-emerald-100">{gold.format(item.gold.total)} gold{detail && ` · ${detail}`}</span></span>
                    </button>
                  </li>
                )
              })}
              {!items.length && <li className="py-3 text-sm text-slate-300">No items match these filters.</li>}
            </ul>
          </section>
        </div>
      )}
    </section>
  )
}
