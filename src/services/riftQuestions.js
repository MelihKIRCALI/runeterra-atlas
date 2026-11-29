const questions = [
  ['Ahri', 'Ability', 'An orb deals magic damage on its way out and true damage on its way back.', 'The same champion can charm an enemy with a kiss.'],
  ['Ashe', 'Ability', 'An arrow can cross the entire map and stuns the enemy champion it hits.', 'A hawk spirit lets this archer scout the map from a distance.'],
  ['Bard', 'Ability', 'A spell puts allies, enemies and even turrets into stasis.', 'This roaming caretaker collects chimes across the map.'],
  ['Blitzcrank', 'Ability', 'A mechanical hand shoots forward and drags the first enemy it hits back to its owner.', 'This golden golem also has an empowered uppercut that knocks enemies into the air.'],
  ['Braum', 'Passive', 'Once this champion applies the first stack, allies can help stack a mark that stuns the target.', 'A giant shield protects allies from incoming projectiles.'],
  ['Darius', 'Passive', 'Repeated attacks stack a bleed. Reaching five stacks grants a surge of attack damage.', 'A killing blow with this champion’s axe ultimate lets him cast it again.'],
  ['Ekko', 'Ability', 'The caster returns to a position they occupied a few seconds earlier and heals.', 'This inventor designed a device in Zaun that lets him rewind time.'],
  ['Jhin', 'Passive', 'Every fourth shot is a guaranteed critical strike, then the weapon must reload.', 'His ultimate fires four long-range shots from a fixed position.'],
  ['Jinx', 'Passive', 'Helping take down a champion or destroying a structure triggers a rush of movement and attack speed.', 'She swaps between a minigun and a rocket launcher.'],
  ['Kindred', 'Lore', 'Two spirits personify death. One offers a swift end to those who accept it; the other hunts those who flee.', 'The pair is known as Lamb and Wolf.'],
  ['Lux', 'Ability', 'A wand shields allies on both the outward and return trips.', 'This Demacian mage can fire a beam of light after a brief charge.'],
  ['Neeko', 'Passive', 'This champion can take on the appearance of a minion or another unit.', 'A shapeshifting vastaya with chameleon features comes from the Oovi-Kat tribe.'],
  ['Ornn', 'Passive', 'A smith can forge items away from base and later upgrade them for allies.', 'This Freljordian demigod summons a charging elemental ram.'],
  ['Poppy', 'Lore', 'A yordle searches for a hero worthy of wielding the enormous hammer she carries.', 'She can swing that hammer to send enemies flying back toward their base.'],
  ['Shen', 'Ability', 'An ally anywhere on the map gains a shield before this champion teleports to them.', 'This member of the Kinkou fights with a spirit blade he can call to his side.'],
  ['Sylas', 'Ability', 'The caster steals an enemy champion’s ultimate and can use it themselves.', 'This escaped Demacian prisoner fights with the chains that once held him.'],
  ['Teemo', 'Ability', 'A trap sits unseen until an enemy steps on it and releases a cloud of poison.', 'This yordle is a scout who also fires a blinding dart.'],
  ['Thresh', 'Ability', 'An ally can click a thrown lantern to dash back to the champion who placed it.', 'This warden also catches opponents with a hook and collects souls.'],
]

export const roundsPerGame = 5

export function canStartRiftQuiz(champions) {
  return questions.filter(([id]) => champions?.[id]).length >= roundsPerGame
}

function shuffled(list) {
  const result = [...list]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    const current = result[index]
    result[index] = result[other]
    result[other] = current
  }
  return result
}

export function makeRiftRounds(champions) {
  const roster = Object.values(champions)
  if (roster.length < 4) return []

  return shuffled(questions.filter(([id]) => champions[id]))
    .slice(0, roundsPerGame)
    .map(([id, category, clue, hint]) => {
      const answer = champions[id]
      const others = roster.filter((champion) => champion.id !== id)
      const [primaryClass] = answer.tags
      const similar = others.filter((champion) => champion.tags.includes(primaryClass))
      const rest = others.filter((champion) => !champion.tags.includes(primaryClass))
      const distractors = [...shuffled(similar), ...shuffled(rest)].slice(0, 3)

      return { answer, category, clue, hint, options: shuffled([answer, ...distractors]) }
    })
}
