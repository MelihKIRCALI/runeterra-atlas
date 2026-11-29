export const rushKey = 'runeterra-atlas-minion-rush'
export const clearGoal = 25
export const cannonTime = 9000
export const startingRush = { champion: 'Ashe', gold: 0, kills: 0, escaped: 0, cannonDeadline: 0, blade: 0, banner: 0, focus: 0, wounds: 0, charge: 0 }

export const upgrades = {
  blade: { name: 'Sharpened Blade', description: '+2 damage per attack.', price: 16, increment: 10 },
  banner: { name: 'Bounty Banner', description: '+3 gold per minion defeated.', price: 24, increment: 16 },
  focus: { name: 'Battle Focus', description: 'Charge your ability one attack faster.', price: 32, increment: 24, cap: 2 },
}

export const rushAbilities = {
  steel: { name: 'Siege Breaker', description: 'Double attack damage, plus 6 against cannon minions.', icon: '◆' },
  arcane: { name: 'Arcane Burst', description: 'Double attack damage plus 3. Excess damage carries to the next minion.', icon: '✦' },
  volley: { name: 'Finishing Volley', description: 'Double attack damage. A finishing shot earns 4 bonus gold.', icon: '➶' },
}

export function rushAbility(champion) {
  if (champion.tags[0] === 'Mage') return 'arcane'
  return champion.stats.attackrange > 300 ? 'volley' : 'steel'
}

export function chargeNeeded(game) {
  return 5 - game.focus
}

export function upgradePrice(game, kind) {
  const { price, increment } = upgrades[kind]
  return price + game[kind] * increment
}

export function minionAt(completed) {
  const wave = Math.floor(completed / 5) + 1
  const position = completed % 5
  const kind = position === 4 ? 'cannon' : position < 2 ? 'melee' : 'caster'
  const [baseHealth, baseGold, growth] = { melee: [13, 8, 4], caster: [11, 9, 4], cannon: [36, 20, 6] }[kind]
  return { kind, wave, position: position + 1, health: baseHealth + (wave - 1) * growth, gold: baseGold + (wave - 1) }
}

export function waveBonus(wave) {
  return 8 + wave * 2
}

export function strikeRush(game, { base, ability, type, now }) {
  const special = type === 'ability'
  const required = chargeNeeded(game)
  if (game.cannonDeadline && now >= game.cannonDeadline) return null
  if (special && (game.charge < required || !Object.hasOwn(rushAbilities, ability))) return null

  const completed = game.kills + game.escaped
  const minion = minionAt(completed)
  const damage = base + 2 * game.blade
  const extra = ability === 'arcane' ? 3 : ability === 'steel' && minion.kind === 'cannon' ? 6 : 0
  const strike = special ? damage * 2 + extra : damage
  const remaining = minion.health - game.wounds
  const charge = special ? 0 : Math.min(required, game.charge + 1)
  const defeated = strike >= remaining
  const waveCleared = defeated && minion.kind === 'cannon'
  const bonus = waveCleared ? waveBonus(minion.wave) : 0
  const gold = defeated ? minion.gold + 3 * game.banner + bonus + (special && ability === 'volley' ? 4 : 0) : 0
  const nextMinion = minionAt(completed + 1)
  const carry = special && ability === 'arcane' && defeated ? Math.min(strike - remaining, nextMinion.health - 1) : 0
  const next = defeated
    ? { ...game, charge, gold: game.gold + gold, kills: game.kills + 1, wounds: carry, cannonDeadline: nextMinion.kind === 'cannon' ? now + cannonTime : 0 }
    : { ...game, charge, wounds: game.wounds + strike }

  return { next, minion, waveCleared, bonus, gold, damage: Math.min(remaining, strike) }
}

export function reduceRush(game, action) {
  if (action.type === 'expire') {
    if (!game.cannonDeadline || action.deadline !== game.cannonDeadline || action.now < game.cannonDeadline) return game
    return { ...game, escaped: game.escaped + 1, wounds: 0, cannonDeadline: 0 }
  }
  if (action.type === 'champion') return { ...game, champion: action.id }
  if (action.type === 'buy') {
    const upgrade = upgrades[action.kind]
    if (!upgrade || game[action.kind] >= (upgrade.cap ?? Infinity)) return game
    const price = upgradePrice(game, action.kind)
    return price <= game.gold ? { ...game, gold: game.gold - price, [action.kind]: game[action.kind] + 1 } : game
  }

  if (action.type !== 'attack' && action.type !== 'ability') return game
  return strikeRush(game, action)?.next ?? game
}

export function readRush() {
  try {
    const stored = JSON.parse(localStorage.getItem(rushKey))
    const game = { ...startingRush }
    for (const key of ['gold', 'kills', 'escaped', 'cannonDeadline', 'blade', 'banner', 'focus', 'wounds', 'charge']) {
      if (Number.isSafeInteger(stored?.[key]) && stored[key] >= 0) game[key] = stored[key]
    }
    if (typeof stored?.champion === 'string') game.champion = stored.champion
    game.focus = Math.min(game.focus, upgrades.focus.cap)
    game.charge = Math.min(game.charge, chargeNeeded(game))
    const current = minionAt(game.kills + game.escaped)
    game.wounds = Math.min(game.wounds, current.health - 1)
    game.cannonDeadline = current.kind === 'cannon' ? game.cannonDeadline || Date.now() + cannonTime : 0
    return game
  } catch {
    return startingRush
  }
}
