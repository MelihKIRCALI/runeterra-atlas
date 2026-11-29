import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DataStatus } from '../components/DataStatus.jsx'
import { DraftArena } from '../components/DraftArena.jsx'
import { useGameData } from '../hooks/useGameData.js'
import { gameImage } from '../services/dataDragon.js'
import { practiceLineups } from '../services/draftBattle.js'

const sides = {
  blue: { name: 'Blue Side', color: 'text-sky-300', frame: 'border-sky-400/30 bg-sky-950/25', selected: 'border-sky-300 bg-sky-950/70' },
  red: { name: 'Red Side', color: 'text-rose-300', frame: 'border-rose-400/30 bg-rose-950/25', selected: 'border-rose-300 bg-rose-950/70' },
}
const positions = ['Top', 'Jungle', 'Mid', 'Bot', 'Support']
const storageKey = 'runeterra-atlas-draft'
const emptyDraft = { blue: Array(positions.length).fill(null), red: Array(positions.length).fill(null) }
const control = 'min-h-11 rounded-md border border-white/20 px-3 text-sm font-semibold hover:bg-white/10'
const compactDraft = '(width < 64rem)'

function readDraft() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    const seen = new Set()
    return Object.fromEntries(Object.keys(sides).map((side) => [
      side,
      positions.map((_, index) => {
        const id = stored?.[side]?.[index]
        if (typeof id !== 'string' || !id.trim() || seen.has(id)) return null
        seen.add(id)
        return id
      }),
    ]))
  } catch {
    return emptyDraft
  }
}

function DraftSide({ side, picks, champions, target, compact, onTarget, onRemove }) {
  const theme = sides[side]
  const classes = new Map()
  for (const id of picks) {
    for (const tag of champions?.[id]?.tags ?? []) {
      classes.set(tag, (classes.get(tag) ?? 0) + 1)
    }
  }

  return (
    <section aria-labelledby={`${side}-side-title`} className={`min-w-0 rounded-xl border p-4 ${theme.frame}`}>
      <header className="mb-3 flex items-center justify-between gap-3">
        <h2 id={`${side}-side-title`} className={`font-serif text-2xl font-semibold ${theme.color}`}>{theme.name}</h2>
        <span className="text-sm text-slate-300">{picks.filter(Boolean).length} / {positions.length} picked</span>
      </header>

      <ul className="space-y-2">
        {positions.map((position, index) => {
          const id = picks[index]
          const champion = champions?.[id]
          const active = target?.side === side && target.index === index
          return (
            <li key={position} className={`flex min-h-14 items-center gap-2 rounded-lg border pr-1 ${active ? theme.selected : 'border-white/10 bg-ink/75'}`}>
              <button
                type="button"
                aria-label={`Select ${theme.name} ${position} slot`}
                aria-pressed={active}
                aria-haspopup={compact ? 'dialog' : undefined}
                onClick={() => onTarget({ side, index })}
                className="min-h-12 w-20 shrink-0 rounded-md px-2 text-left text-sm font-semibold hover:bg-white/10"
              >
                {position}
              </button>
              {champion ? (
                <Link to={`/champions/${id}`} className="flex min-w-0 grow items-center gap-2 rounded text-sm font-semibold hover:underline">
                  <img src={gameImage('champion', champion.image.full)} width="34" height="34" alt="" className="size-8 shrink-0 rounded" />
                  <span className="break-words">{champion.name}</span>
                </Link>
              ) : (
                <span className="grow break-words text-sm text-slate-400">{id || 'Open slot'}</span>
              )}
              {id && (
                <button
                  type="button"
                  onClick={() => onRemove(side, index)}
                  aria-label={`Remove ${champion?.name ?? id} from ${theme.name}`}
                  className="min-h-11 min-w-11 shrink-0 rounded-md text-xl text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  ×
                </button>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-4 flex flex-wrap gap-2" aria-label={`${theme.name} champion classes`}>
        {classes.size ? (
          [...classes].sort(([a], [b]) => a.localeCompare(b)).map(([tag, count]) => (
            <span key={tag} className={`rounded-full border border-white/15 px-2.5 py-1 text-xs font-semibold ${theme.color}`}>
              {count} {count === 1 ? tag : tag === 'Marksman' ? 'Marksmen' : `${tag}s`}
            </span>
          ))
        ) : (
          <p className="text-sm text-slate-400">Champion classes appear as you pick.</p>
        )}
      </div>
    </section>
  )
}

export function DraftLab({ draft, onDraftChange }) {
  const [params, setParams] = useSearchParams()
  const [savedDraft, setSavedDraft] = useState(readDraft)
  const [target, setTarget] = useState(() => {
    const lineups = draft ?? savedDraft
    for (const side of Object.keys(sides)) {
      const index = lineups[side].indexOf(null)
      if (index !== -1) return { side, index }
    }
    return null
  })
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [battle, setBattle] = useState(null)
  const [compact, setCompact] = useState(() => window.matchMedia(compactDraft).matches)
  const pickerRef = useRef(null)
  const searchRef = useRef(null)
  const bindSearch = useCallback((input) => {
    searchRef.current = input
    if (input && pickerRef.current?.open) input.focus()
  }, [])
  const { data: champions, loading, error, retry } = useGameData('champion')

  const lineups = draft ?? savedDraft
  const picked = new Set([...lineups.blue, ...lineups.red].filter(Boolean))
  const transferId = params.get('pick')
  const transfer = transferId && Object.hasOwn(champions ?? {}, transferId) ? champions[transferId] : null
  const transferPicked = transfer && picked.has(transfer.id)
  const occupant = target && champions?.[lineups[target.side][target.index]]
  const search = query.trim().toLowerCase()
  const matches = Object.values(champions ?? {})
    .filter((champion) => champion.name.toLowerCase().includes(search) || champion.tags.some((tag) => tag.toLowerCase().includes(search)))
    .sort((a, b) => a.name.localeCompare(b.name))
  const dirty = JSON.stringify(lineups) !== JSON.stringify(savedDraft)
  const battleReady = Object.values(lineups).flat().every((id) => id && champions?.[id])
  const practiceReady = Object.values(practiceLineups).flat().every((id) => champions?.[id])

  useEffect(() => {
    const breakpoint = window.matchMedia(compactDraft)
    const resize = (event) => {
      if (!event.matches) pickerRef.current?.close()
      setCompact(event.matches)
    }
    breakpoint.addEventListener('change', resize)
    return () => breakpoint.removeEventListener('change', resize)
  }, [])

  function selectSlot(slot) {
    setTarget(slot)
    const picker = pickerRef.current
    if (!picker || picker.open) return
    setQuery('')
    picker.showModal()
    searchRef.current?.focus()
  }

  function pickChampion(champion) {
    if (!target || picked.has(champion.id)) return
    const { side, index } = target
    const lineup = [...lineups[side]]
    lineup[index] = champion.id
    onDraftChange((previous) => {
      const current = previous ?? savedDraft
      if (current.blue.includes(champion.id) || current.red.includes(champion.id)) return current
      return { ...current, [side]: current[side].map((id, slot) => slot === index ? champion.id : id) }
    })
    setStatus(`${champion.name} picked for ${sides[side].name} ${positions[index]}.`)

    const otherSide = side === 'blue' ? 'red' : 'blue'
    const next = lineup.indexOf(null)
    const other = lineups[otherSide].indexOf(null)
    const following = next !== -1 ? { side, index: next } : other !== -1 ? { side: otherSide, index: other } : null
    setTarget(following)
    if (pickerRef.current?.open) {
      if (following) {
        setQuery('')
        searchRef.current?.focus()
      } else {
        pickerRef.current.close()
      }
    }
  }

  function removePick(side, index) {
    const id = lineups[side][index]
    onDraftChange((previous) => {
      const current = previous ?? savedDraft
      return { ...current, [side]: current[side].map((pick, slot) => slot === index ? null : pick) }
    })
    setTarget({ side, index })
    setStatus(`${champions?.[id]?.name ?? id} removed from ${sides[side].name}.`)
  }

  function saveDraft() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(lineups))
      setSavedDraft(lineups)
      setStatus('Draft saved in this browser.')
    } catch {
      setStatus('Could not save the draft. Check your browser storage settings.')
    }
  }

  function dismissTransfer() {
    const next = new URLSearchParams(params)
    next.delete('pick')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  if (battle) {
    return <DraftArena lineups={battle === 'practice' ? practiceLineups : lineups} champions={champions} practice={battle === 'practice'} onExit={() => setBattle(null)} />
  }

  const pool = (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 id="draft-pool-title" className="font-serif text-2xl font-semibold text-accent-soft">Champion Pool</h2>
        {compact && <button type="button" onClick={() => pickerRef.current.close()} className={control}>Done</button>}
      </div>
      <p aria-live="polite" className={`mt-1 text-sm ${target ? sides[target.side].color : 'text-slate-300'}`}>
        {target ? `Picking for ${sides[target.side].name} · ${positions[target.index]}${compact && occupant ? ` · Replaces ${occupant.name}` : ''}` : 'Both teams are full. Select a slot to replace a pick.'}
      </p>
      {loading || error ? (
        <DataStatus loading={loading} error={error} retry={retry} />
      ) : (
        <>
          <label htmlFor="draft-search" className="mt-4 block text-sm font-semibold">Search by name or class</label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="draft-search"
              ref={bindSearch}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 min-w-0 grow rounded-md border border-white/25 bg-ink px-3 text-base"
            />
            {query && <button type="button" onClick={() => setQuery('')} className={control}>Clear</button>}
          </div>

          {matches.length ? (
            <ul className="mt-4 grid max-h-96 grid-cols-1 gap-2 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {matches.map((champion) => {
                const used = picked.has(champion.id)
                return (
                  <li key={champion.id} className="min-w-0">
                    <button
                      type="button"
                      disabled={used || !target}
                      onClick={() => pickChampion(champion)}
                      className="flex min-h-14 w-full items-center gap-2 rounded-md border border-white/10 bg-ink p-2 text-left hover:border-accent hover:bg-panel-hover disabled:opacity-65"
                    >
                      <img src={gameImage('champion', champion.image.full)} alt="" width="34" height="34" loading="lazy" className="size-8 shrink-0 rounded" />
                      <span className="min-w-0">
                        <span className="block break-words text-sm font-semibold">{champion.name}</span>
                        <span className="block text-xs text-slate-300">{used ? 'Already picked' : champion.tags.join(' · ')}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-300">No champions match your search.</p>
          )}
        </>
      )}
    </>
  )

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <Link to="/esports" className="inline-flex min-h-8 items-center text-sm font-semibold text-accent hover:underline">← Esports</Link>
      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl font-semibold sm:text-6xl">Draft Lab</h1>
          <p className="mt-3 max-w-lg text-slate-300">Select a slot, then pick a champion. Each champion can appear once across both teams.</p>
        </div>
        <button type="button" onClick={saveDraft} className="min-h-11 rounded-md bg-accent px-5 text-sm font-bold text-slate-950 hover:bg-accent-soft">
          Save Draft
        </button>
      </header>
      <p role="status" className="mt-3 min-h-6 text-sm text-slate-300">
        {status} {dirty && <span className="text-accent-soft">Unsaved changes</span>}
      </p>

      {transfer && (
        <section aria-label="Champion Compare transfer" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/35 bg-panel p-4">
          <div className="flex items-center gap-3">
            <img src={gameImage('champion', transfer.image.full)} alt="" width="42" height="42" className="size-10 rounded-md" />
            <div>
              <h2 className="font-semibold text-accent-soft">{transfer.name} from Champion Compare</h2>
              <p className="mt-1 text-sm text-slate-300">
                {transferPicked ? 'This champion is already in your draft.' : 'Choose where to put this champion.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            {!transferPicked && (
              <label className="grid gap-1 text-sm font-semibold text-slate-200">
                Draft slot
                <select
                  value={target ? `${target.side}-${target.index}` : ''}
                  onChange={(event) => {
                    const [side, index] = event.target.value.split('-')
                    setTarget({ side, index: Number(index) })
                  }}
                  className="min-h-11 max-w-full rounded-md border border-white/25 bg-ink px-2 text-sm"
                >
                  <option value="" disabled>Choose a slot</option>
                  {Object.entries(sides).map(([side, theme]) => (
                    <optgroup key={side} label={theme.name}>
                      {positions.map((position, index) => {
                        const id = lineups[side][index]
                        const name = champions?.[id]?.name ?? id
                        return <option key={position} value={`${side}-${index}`}>{position} · {name ?? 'Open'}</option>
                      })}
                    </optgroup>
                  ))}
                </select>
              </label>
            )}
            <button type="button" onClick={dismissTransfer} className={control}>{transferPicked ? 'Dismiss' : 'Cancel'}</button>
            {!transferPicked && (
              <button
                type="button"
                disabled={!target}
                onClick={() => { pickChampion(transfer); dismissTransfer() }}
                className="min-h-11 rounded-md bg-accent px-3 text-sm font-bold text-slate-950 hover:bg-accent-soft disabled:opacity-50"
              >
                {occupant ? `Replace with ${transfer.name}` : `Add ${transfer.name} to selected slot`}
              </button>
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="draft-arena-entry" className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200/30 bg-[#1d1b24] px-4 py-4 sm:px-5">
        <div>
          <h2 id="draft-arena-entry" className="font-serif text-2xl font-semibold text-[#f3d199]">Draft Arena</h2>
          <p className="mt-1 text-sm text-slate-300">
            {battleReady ? 'Both teams are ready. Pick a tactic each round and play first to two wins.' : 'Fill both lineups to battle with your own teams.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setBattle('practice')} disabled={!practiceReady} className={`${control} disabled:opacity-50`}>Try practice match</button>
          <button type="button" onClick={() => setBattle('custom')} disabled={!battleReady} className="min-h-11 rounded-md bg-[#f3d199] px-4 text-sm font-bold text-[#1e160d] hover:bg-[#ffe3b7] disabled:opacity-50">
            Start Battle
          </button>
        </div>
      </section>

      <div className="mt-5 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.15fr)]">
        {Object.keys(sides).map((side) => (
          <DraftSide key={side} side={side} picks={lineups[side]} champions={champions} target={target} compact={compact} onTarget={selectSlot} onRemove={removePick} />
        ))}

        {compact ? (
          <dialog
            ref={pickerRef}
            aria-labelledby="draft-pool-title"
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              pickerRef.current.close()
            }}
            className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded-xl border border-accent/35 bg-panel p-4 text-stone-100 backdrop:bg-black/75"
          >
            {pool}
          </dialog>
        ) : (
          <section aria-labelledby="draft-pool-title" className="min-w-0 rounded-xl border border-accent/25 bg-panel p-4">{pool}</section>
        )}
      </div>
    </section>
  )
}
