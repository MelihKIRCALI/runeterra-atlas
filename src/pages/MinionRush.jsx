import { useCallback, useEffect, useReducer, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { companions } from '../components/companions.js'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { cannonTime, chargeNeeded, clearGoal, minionAt, readRush, reduceRush, rushAbilities, rushAbility, rushKey, strikeRush, upgradePrice, upgrades, waveBonus } from '../services/minionRush.js'
import './MinionRush.css'

const names = { melee: 'Melee minion', caster: 'Caster minion', cannon: 'Cannon minion' }
const numbers = new Intl.NumberFormat('en')
const chibis = Object.fromEntries(Object.values(companions).map(({ id }) => [id.replaceAll('-', ''), `/companions/${id}-chibi.png`]))
const waveTypes = ['melee', 'melee', 'caster', 'caster', 'cannon']
const currentTime = () => Date.now()

function Minion({ kind }) {
  return (
    <span className={`rush-minion rush-minion--${kind}`} aria-hidden="true">
      <span className="rush-minion-feet" />
      <span className="rush-minion-body" />
      <span className="rush-minion-helm"><span /></span>
      <span className="rush-minion-gear" />
    </span>
  )
}

function CannonClock({ deadline, wave, onExpire }) {
  const [now, setNow] = useState(currentTime)
  const remaining = Math.max(0, Math.min(cannonTime, deadline - now))

  useEffect(() => {
    const ticker = window.setInterval(() => setNow(currentTime()), 100)
    const timeout = window.setTimeout(() => onExpire(deadline, wave), Math.max(0, deadline - currentTime()))
    return () => {
      window.clearInterval(ticker)
      window.clearTimeout(timeout)
    }
  }, [deadline, wave, onExpire])

  return (
    <div className="rush-cannon-clock" data-urgent={remaining <= 3000}>
      <p role="timer" className="flex items-center justify-between gap-2 text-xs font-bold">
        <span>Cannon escapes in</span>
        <span className="tabular-nums">{(Math.ceil(remaining / 100) / 10).toFixed(1)}s</span>
      </p>
      <progress aria-label="Cannon time remaining" value={remaining} max={cannonTime} />
    </div>
  )
}

export function MinionRush() {
  const roster = useGameData('champion')
  const [game, dispatch] = useReducer(reduceRush, undefined, readRush)
  const [attack, setAttack] = useState(null)
  const [notice, setNotice] = useState('')
  const champions = Object.values(roster.data ?? {}).sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const champion = champions.find(({ id }) => id === game.champion) ?? champions[0]
  const ranged = (champion?.stats?.attackrange ?? 0) > 300
  const base = ranged ? 3 : 4
  const damage = base + game.blade * 2
  const ability = champion ? rushAbility(champion) : 'steel'
  const skill = rushAbilities[ability]
  const sprite = champion && chibis[champion.id.toLowerCase()]
  const required = chargeNeeded(game)
  const charged = game.charge >= required
  const resolved = game.kills + game.escaped
  const minion = minionAt(resolved)
  const hp = minion.health - game.wounds
  const cannon = minion.kind === 'cannon'
  const clearBonus = cannon ? waveBonus(minion.wave) : 0
  const reward = minion.gold + 3 * game.banner + clearBonus
  const complete = game.kills >= clearGoal
  const nextMilestone = (Math.floor(game.kills / clearGoal) + 1) * clearGoal
  const wavesCleared = minion.wave - 1 - game.escaped

  const expireCannon = useCallback((deadline, wave) => {
    const now = currentTime()
    dispatch({ type: 'expire', deadline, now })
    setAttack((last) => ({ key: (last?.key ?? 0) + 1, escaped: true }))
    setNotice(`Cannon escaped. Wave ${wave} ended without a bonus.`)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(rushKey, JSON.stringify(game))
    } catch {
      // The game can still run when browser storage is unavailable.
    }
  }, [game])

  function hit(now, type = 'attack') {
    if (!champion) return
    if (game.cannonDeadline && now >= game.cannonDeadline) {
      expireCannon(game.cannonDeadline, minion.wave)
      return
    }
    const action = { type, base, ability, now }
    const result = strikeRush(game, action)
    if (!result) return
    const effect = type === 'ability' ? ability : ranged ? 'ranged' : 'melee'
    setAttack((last) => ({ key: (last?.key ?? 0) + 1, damage: result.damage, gold: result.gold, effect, wave: result.waveCleared ? result.minion.wave : null }))
    if (result.waveCleared) {
      setNotice(`Wave ${minion.wave} cleared. +${result.gold} gold, including a ${result.bonus} gold wave bonus.${result.next.kills % clearGoal === 0 ? ` Milestone: ${result.next.kills} minions defeated!` : ''}`)
    } else if (result.gold) {
      setNotice(`${names[minion.kind]} defeated. +${result.gold} gold.`)
    } else if (type === 'ability') {
      setNotice(`${skill.name} dealt ${result.damage} damage.`)
    }
    dispatch(action)
  }

  function buy(kind) {
    if (game.gold < upgradePrice(game, kind)) return
    dispatch({ type: 'buy', kind })
    setNotice(`Upgraded ${upgrades[kind].name} to level ${game[kind] + 1}.`)
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <Link to="/#play-explore" className="inline-flex min-h-10 items-center text-sm font-semibold text-accent hover:underline">← Play &amp; Explore</Link>
      <header className="mt-3">
        <h1 className="font-serif text-5xl font-semibold text-accent-soft sm:text-6xl">Minion Rush</h1>
        <p className="mt-2 text-slate-300">Pick a champion, clear the lane, and spend your gold on upgrades.</p>
      </header>

      {!champion ? <DataStatus {...roster} error={roster.error ?? 'The champion roster is unavailable.'} /> : (
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,.85fr)]">
          <section
            aria-label="Minion lane"
            className="min-w-0 overflow-hidden rounded-xl border border-[#c8a86b6a] bg-[#111822]"
            onKeyDown={(event) => {
              if (event.key.toLowerCase() !== 'q' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('select')) return
              event.preventDefault()
              hit(currentTime(), 'ability')
            }}
          >
            <div className="flex flex-wrap items-end gap-3 p-4">
              <label className="grid min-w-0 flex-1 gap-1 text-sm font-semibold text-slate-200">
                Champion
                <select
                  value={champion.id}
                  onChange={(event) => { dispatch({ type: 'champion', id: event.target.value }); setAttack(null) }}
                  className="min-h-11 w-full max-w-64 rounded-md border border-white/25 bg-slate-950 px-2 text-base"
                >
                  {champions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              <p className="rounded-md border border-white/15 px-3 py-2 text-sm font-semibold text-amber-100">{damage} damage · {ranged ? 'Ranged' : 'Melee'}</p>
            </div>

            <div className="rush-lane relative isolate overflow-hidden px-4 py-5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-amber-100">
                <p>Wave {minion.wave} · {minion.position} / 5</p>
                <ol className="rush-wave" aria-label="Minions in this wave">
                  {waveTypes.map((kind, index) => (
                    <li key={index} className={`rush-wave-mark rush-wave-mark--${kind}`} aria-label={names[kind]} aria-current={index + 1 === minion.position ? 'step' : undefined} data-cleared={index + 1 < minion.position} />
                  ))}
                </ol>
              </div>
              <div className="rush-duel relative mx-auto grid max-w-lg grid-cols-[minmax(0,5.5rem)_minmax(0,1fr)] items-center justify-items-center gap-2 py-4 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)] sm:gap-4">
                {cannon && game.cannonDeadline > 0 && <CannonClock key={game.cannonDeadline} deadline={game.cannonDeadline} wave={minion.wave} onExpire={expireCannon} />}
                <div className="w-full min-w-0 text-center">
                  <img
                    key={attack?.key ?? champion.id}
                    src={sprite ?? gameImage('champion', champion.image.full)}
                    alt=""
                    width="64"
                    height="64"
                    className="rush-champion mx-auto"
                    data-sprite={Boolean(sprite)}
                    data-attack={attack?.effect}
                  />
                  <span className="mt-1.5 block break-words text-xs font-semibold text-amber-100">{champion.name}</span>
                </div>
                <button type="button" onClick={() => hit(currentTime())} aria-label={`Attack ${names[minion.kind].toLowerCase()}`} className="rush-target" data-finisher={hp <= damage} data-cannon={cannon}>
                  <Minion key={resolved} kind={minion.kind} />
                  <span className="relative text-center text-base font-bold">{names[minion.kind]}</span>
                  <span className="relative text-xs font-semibold text-amber-100">{hp <= damage ? 'Last hit ready' : 'Click to attack'}</span>
                </button>
                {attack?.effect && (
                  <span key={attack.key} aria-hidden="true" className={`rush-hit rush-hit--${attack.effect}`}>
                    <span>{attack.gold ? `+${attack.gold} gold` : `−${attack.damage}`}</span>
                  </span>
                )}
              </div>
              {attack?.wave && <p key={attack.key} aria-hidden="true" className="rush-wave-clear">Wave {attack.wave} cleared</p>}
              {attack?.escaped && <p key={attack.key} aria-hidden="true" className="rush-wave-clear">Cannon escaped</p>}
              <div className="mx-auto max-w-sm">
                <p className="mb-1 flex flex-wrap justify-between gap-1 text-sm font-semibold tabular-nums text-white">
                  <span>{hp} / {minion.health} HP</span>
                  <span className="text-xs text-amber-100">{numbers.format(reward)} gold on defeat{cannon ? ` · includes +${clearBonus} wave bonus` : ''}</span>
                </p>
                <meter aria-label="Minion health" min={0} max={minion.health} value={hp} className="rush-health block w-full" />
              </div>
            </div>
            <div className="rush-ability flex flex-wrap items-center gap-3 bg-slate-950/65 p-4">
              <div className="min-w-0 flex-1 basis-52">
                <p className="text-sm font-semibold text-sky-100">{skill.name} · {charged ? 'Ready' : `${game.charge} / ${required} charge`}</p>
                <progress className="mt-1.5 block h-1.5 w-full accent-sky-300" aria-label="Ability charge" value={game.charge} max={required} />
                <p className="mt-1.5 text-xs text-slate-300">{skill.description}</p>
              </div>
              <button
                type="button"
                disabled={!charged}
                onClick={() => hit(currentTime(), 'ability')}
                aria-keyshortcuts="Q"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-sky-300/40 bg-sky-300 px-3 text-sm font-bold text-slate-950 enabled:hover:bg-sky-200 disabled:bg-slate-800 disabled:text-slate-300"
              ><kbd className="rounded border border-current px-1" aria-hidden="true">Q</kbd> {skill.icon} Cast ability</button>
            </div>
          </section>

          <aside className="min-w-0 rounded-xl border border-accent/25 bg-panel p-4 sm:p-5" aria-labelledby="rush-shop">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="rush-shop" className="font-serif text-2xl font-semibold text-accent-soft">Lane Shop</h2>
              <p className="rounded-md bg-amber-100 px-3 py-2 text-sm font-bold tabular-nums text-amber-950">{numbers.format(game.gold)} gold</p>
            </div>
            <ul className="mt-3 space-y-2">
              {Object.entries(upgrades).map(([id, upgrade]) => {
                const price = upgradePrice(game, id)
                const capped = game[id] >= (upgrade.cap ?? Infinity)
                return (
                  <li key={id}>
                    <button type="button" onClick={() => buy(id)} disabled={capped || game.gold < price} className="flex min-h-16 w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-white/20 bg-ink p-3 text-left hover:border-accent disabled:opacity-65">
                      <span>
                        <span className="block font-semibold text-accent-soft">{upgrade.name} · Lv. {game[id]}</span>
                        <span className="mt-1 block text-xs text-slate-300">{upgrade.description}</span>
                      </span>
                      <span className="text-sm font-semibold text-amber-100">{capped ? 'Max level' : `${numbers.format(price)} gold`}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mt-5 border-t border-white/15 pt-4">
              <h3 className="font-serif text-xl font-semibold text-accent-soft">{complete ? 'First milestone reached' : `Defeat ${clearGoal} minions`}</h3>
              <p className="mt-1 text-sm text-slate-200">{numbers.format(game.kills)} minions defeated · {wavesCleared} waves cleared</p>
              {game.escaped > 0 && <p className="mt-1 text-xs text-slate-300">{game.escaped} {game.escaped === 1 ? 'cannon' : 'cannons'} escaped</p>}
              <progress aria-label={`Progress to ${nextMilestone} minions`} value={game.kills % clearGoal} max={clearGoal} className="mt-2 block h-2 w-full accent-accent" />
              <p className="mt-1.5 text-xs text-slate-300">Next milestone · {numbers.format(nextMilestone)} minions</p>
            </div>
            <p role="status" className="mt-3 min-h-5 text-sm text-accent-soft">{notice}</p>
          </aside>
        </div>
      )}
    </section>
  )
}
