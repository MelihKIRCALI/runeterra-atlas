export const tactics = {
  engage: {
    name: 'Engage', symbol: '↗', beats: 'poke',
    description: 'Turn the round into a close fight. Favors Tanks and Fighters.',
    advantage: 'Engage breaks through Poke before the backline can settle.',
    weights: { Tank: 5, Fighter: 5, Assassin: 4, Support: 2 },
  },
  poke: {
    name: 'Poke', symbol: '◎', beats: 'protect',
    description: 'Keep your distance and wear them down. Favors Mages and Marksmen.',
    advantage: 'Poke chips away at Protect before its frontline can close the gap.',
    weights: { Mage: 5, Marksman: 5, Support: 2 },
  },
  protect: {
    name: 'Protect', symbol: '◇', beats: 'engage',
    description: 'Cover your damage dealers. Favors Tanks and Supports.',
    advantage: 'Protect absorbs the Engage and keeps its backline in the fight.',
    weights: { Support: 6, Tank: 5, Marksman: 3 },
  },
}

export const practiceLineups = {
  blue: ['Garen', 'Vi', 'Lux', 'Jinx', 'Braum'],
  red: ['Darius', 'Elise', 'Ahri', 'Caitlyn', 'Thresh'],
}

const exchanges = ['Opening', 'Skirmish', 'Finisher']
const sides = ['blue', 'red']
const classHealth = { Tank: 128, Fighter: 114, Support: 102, Mage: 98, Assassin: 96, Marksman: 92 }
const frontline = { Tank: 5, Fighter: 4, Support: 2 }
const exposed = { Marksman: 5, Mage: 4, Assassin: 2 }

function classFit(champion, weights) {
  const [primary, secondary] = champion.tags
  return (weights[primary] ?? 0) + (weights[secondary] ?? 0) * 0.5
}

export function teamFit(team, tactic) {
  return team.reduce((total, champion) => total + classFit(champion, tactics[tactic].weights), 0) / team.length
}

export function createBattleTeams(lineups, champions) {
  return Object.fromEntries(sides.map((side) => [
    side,
    lineups[side].map((id) => ({ ...champions[id], maxHealth: classHealth[champions[id].tags[0]] ?? 100 })),
  ]))
}

export function fullHealth(teams) {
  return Object.fromEntries(Object.values(teams).flat().map(({ id, maxHealth }) => [id, maxHealth]))
}

function chooseRedTactic(team, lastBlueTactic, random) {
  return Object.keys(tactics).map((tactic) => ({
    tactic,
    score: teamFit(team, tactic) + (tactics[tactic].beats === lastBlueTactic ? 1.6 : 0) + random() * 1.8,
  })).sort((a, b) => b.score - a.score)[0].tactic
}

function chooseChampion(team, health, weights, used, random) {
  return team.filter(({ id }) => health[id] > 0).map((champion) => ({
    champion,
    score: classFit(champion, weights) - (used.has(champion.id) ? 6 : 0) + random() * 2,
  })).sort((a, b) => b.score - a.score)[0]?.champion
}

function playAttack({ side, teams, plans, health, fit, used, round, exchange, random }) {
  const other = side === 'blue' ? 'red' : 'blue'
  const tactic = plans[side]
  const actor = chooseChampion(teams[side], health, tactics[tactic].weights, used, random)
  const target = chooseChampion(teams[other], health, tactic === 'engage' && exchange > 0 ? exposed : frontline, new Set(), random)
  if (!actor || !target) return null

  const edge = tactics[tactic].beats === plans[other] ? 11 : 0
  const guard = plans[other] === 'protect' ? 4 + fit[other] : 0
  const damage = Math.min(health[target.id], Math.round(24 + exchange * 5 + fit[side] * 3 + edge + random() * 9 - guard))
  used.add(actor.id)
  const action = {
    engage: ['leads the charge into', 'dives onto', 'breaks through to'],
    poke: ['lands a long-range hit on', 'keeps the pressure on', 'finds a final opening on'],
    protect: ['holds the line against', 'turns back', 'punishes the approach from'],
  }[tactic][exchange]

  return {
    side, tactic, actor: actor.id, actorName: actor.name, target: target.id, damage,
    text: `${actor.name} ${action} ${target.name} for ${damage} damage.`,
    id: `${round}-${exchange}-${side}`,
  }
}

export function resolveDraftRound(teams, blueTactic, previousRounds, random = Math.random, fixedRedTactic) {
  const round = previousRounds.length + 1
  const chosenRed = chooseRedTactic(teams.red, previousRounds.at(-1)?.plans.blue, random)
  const red = fixedRedTactic ?? chosenRed
  const plans = { blue: blueTactic, red }
  const fit = Object.fromEntries(sides.map((side) => [side, teamFit(teams[side], plans[side])]))
  const used = new Set()
  let health = fullHealth(teams)

  const scenes = exchanges.map((label, exchange) => {
    // Both attacks are decided from the same health snapshot.
    const attacks = sides.map((side) => playAttack({ side, teams, plans, health, fit, used, round, exchange, random })).filter(Boolean)
    health = { ...health }
    for (const { target, damage } of attacks) health[target] -= damage
    return { label, attacks, health }
  })

  const totals = Object.fromEntries(sides.map((side) => {
    const maximum = teams[side].reduce((sum, champion) => sum + champion.maxHealth, 0)
    const remaining = teams[side].reduce((sum, champion) => sum + health[champion.id], 0)
    return [side, remaining / maximum]
  }))
  const winner = totals.blue === totals.red ? (random() < 0.5 ? 'blue' : 'red') : totals.blue > totals.red ? 'blue' : 'red'
  const loser = winner === 'blue' ? 'red' : 'blue'
  const attacks = scenes.flatMap((scene) => scene.attacks).filter((attack) => attack.side === winner)
  const standout = attacks.reduce((best, attack) => !best || attack.damage >= best.damage ? attack : best, null)
  const reason = tactics[plans[winner]].beats === plans[loser]
    ? tactics[plans[winner]].advantage
    : totals.blue === totals.red ? 'Both teams finished level on health. The round went to a tiebreak.' : 'The winning side kept a larger share of its team health.'

  return { round, plans, scenes, totals, winner, standout, reason }
}

export function recordDraftRound(teams, tactic, previousRounds, seed = Math.floor(Math.random() * 2 ** 32), fixedRedTactic) {
  let state = seed
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
  return { ...resolveDraftRound(teams, tactic, previousRounds, random, fixedRedTactic), seed }
}
