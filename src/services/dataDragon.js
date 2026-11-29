const DATA_DRAGON_URL = 'https://ddragon.leagueoflegends.com'
const PATCH = '16.23.1'
const CDN_URL = `${DATA_DRAGON_URL}/cdn`

export async function fetchGameData(resource, signal) {
  const response = await fetch(`${CDN_URL}/${PATCH}/data/en_US/${resource}.json`, { signal })

  if (!response.ok) {
    throw new Error(response.status === 404 ? 'This entry could not be found.' : 'Game data could not be loaded.')
  }

  const result = await response.json()
  return result.data
}

export function gameImage(group, filename) {
  return `${CDN_URL}/${PATCH}/img/${group}/${filename}`
}

export function championSplash(id) {
  return `${CDN_URL}/img/champion/splash/${id}_0.jpg`
}

export function isRiftShopItem(item) {
  return item.maps?.['11'] && item.gold?.purchasable && item.inStore !== false
}
