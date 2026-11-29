import { Link } from 'react-router-dom'
import { GameCatalog } from '../components/GameCatalog.jsx'
import { isRiftShopItem } from '../services/dataDragon.js'

function itemSummary(item) {
  const stats = item.description?.match(/<stats>(.*?)<\/stats>/is)?.[1]
  return item.plaintext || stats?.replace(/<br\s*\/?\s*>/gi, ' · ').replace(/<[^>]+>/g, '').trim()
}

function shopItems(data) {
  return Object.entries(data)
    .filter(([, item]) => isRiftShopItem(item))
    .map(([id, item]) => ({
      id,
      name: item.name,
      image: item.image.full,
      description: itemSummary(item),
      metadata: item.gold.total > 0 ? `${item.gold.total.toLocaleString('en-US')} gold` : 'Free',
    }))
}

function riftSpells(data) {
  return Object.values(data)
    .filter((spell) => spell.modes.includes('CLASSIC'))
    .map((spell) => ({
      id: spell.id,
      name: spell.name,
      image: spell.image.full,
      description: spell.description,
      metadata: `${spell.cooldown[0]}s cooldown · Unlocks at level ${spell.summonerLevel}`,
    }))
}

export function Items() {
  return (
    <GameCatalog
      title="Items"
      description="Browse item prices and stats for Summoner’s Rift, including variants from modes that use the same map."
      resource="item"
      imageGroup="item"
      getEntries={shopItems}
    >
      <Link to="/items/black-market" className="mt-4 inline-flex min-h-11 items-center rounded-md border border-accent/35 bg-panel px-4 text-sm font-semibold text-accent-soft hover:bg-panel-hover">Visit Zaun Black Market</Link>
    </GameCatalog>
  )
}

export function SummonerSpells() {
  return (
    <GameCatalog
      title="Summoner Spells"
      description="Look up Summoner’s Rift spell effects, cooldowns, and unlock levels."
      resource="summoner"
      imageGroup="spell"
      getEntries={riftSpells}
    />
  )
}
