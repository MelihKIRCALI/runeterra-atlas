import { regions } from '../pages/regions.js'

export const landmarks = {
  ionia: 'The red fields', freljord: 'Rakelstake', demacia: 'High Silvermere',
  noxus: 'Immortal Bastion', piltover: 'The Piltover skyline', zaun: 'The industrial bridges',
  bilgewater: 'The harbor', targon: 'The mountain pass', shurima: 'The Sun Disc',
  ixtal: 'The water arcology', 'shadow-isles': 'The misty ruins', 'bandle-city': 'The hidden gateway', void: 'The rift',
}

const routes = [
  ['zaun', 'piltover'], ['piltover', 'noxus'], ['piltover', 'bilgewater'],
  ['zaun', 'ixtal'], ['noxus', 'freljord'], ['freljord', 'demacia'], ['noxus', 'ionia'],
  ['piltover', 'ionia'], ['bilgewater', 'shadow-isles'], ['bilgewater', 'ixtal'],
  ['ixtal', 'shurima'], ['shurima', 'targon'], ['shurima', 'void'], ['ionia', 'bandle-city'],
  ['noxus', 'shurima'], ['targon', 'demacia'],
]

export const trailMissions = [
  ['Jinx', 'Caitlyn'], ['Braum', 'Lux'], ['Ahri', 'Thresh'],
  ['Leona', 'Kaisa'], ['Teemo', 'Qiyana'], ['Darius', 'MissFortune'],
]

export const regionById = Object.fromEntries(regions.map((region) => [region.id, region]))
export const championRegion = Object.fromEntries(regions.flatMap((region) => region.championIds.map((id) => [id, region.id])))

export function trailNeighbors(id) {
  if (!regionById[id]) return championRegion[id] ? [championRegion[id]] : []
  const connected = routes.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : [])
  return [...connected, ...regionById[id].championIds]
}

export function shortestTrail(start, goal) {
  const queue = [[start]]
  const visited = new Set([start])
  for (const path of queue) {
    const current = path.at(-1)
    if (current === goal) return path
    for (const neighbor of trailNeighbors(current)) {
      if (visited.has(neighbor)) continue
      visited.add(neighbor)
      queue.push([...path, neighbor])
    }
  }
  return []
}

export function trailMapPosition(id) {
  const region = regionById[id] ?? regionById[championRegion[id]]
  if (region?.id === 'zaun') return ['60%', '64%']
  return region?.mapPosition ?? regionById[region?.sharedPin]?.mapPosition
}

export function hasStamp(entry) {
  return Boolean(entry?.trail || (entry?.visit && entry?.landmark && entry?.profile))
}

export const passportKey = 'runeterra-atlas-passport'

export function readPassport() {
  try {
    const data = JSON.parse(localStorage.getItem(passportKey))
    return Object.fromEntries(regions.flatMap(({ id }) => {
      const entry = data?.[id]
      if (!entry || typeof entry !== 'object') return []
      return [[id, Object.fromEntries(['visit', 'landmark', 'profile', 'trail'].filter((key) => entry[key] === true).map((key) => [key, true]))]]
    }))
  } catch {
    return {}
  }
}
