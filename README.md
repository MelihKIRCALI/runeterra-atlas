# Runeterra Atlas

An English-language fan wiki built with React and Tailwind CSS for the SE 3355 Web Programming midterm project.

## Run locally

Use Node.js 24 and pnpm.

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Run `pnpm lint` to check the source and `pnpm build` to generate the production files in `dist`. Run `pnpm preview` to try that build locally.

## Features

- **Interactive atlas** covers 13 regions. Use the map pins or region menu. Piltover and Zaun share a pin, and Bandle City and the Void are in the region menu. Each region has a landscape, an introduction, and four portraits that open champion profiles.
- **Regional companions** appear in the atlas view. Each region has a chibi champion that patrols and demonstrates E automatically. Clicking alternates Q and W. Ability sounds unlock on interaction and can be muted.
- **Play & Explore** on the home page links to the games, passport, and draft tools.
- **Runeterra Trails** has six navigation challenges. Follow champion and region links, see your route on the map, and compare it with the shortest route. Finishing a trail earns a stamp for its destination region.
- **Explorer’s Passport** tracks all 13 region stamps in your browser. Visit a region, discover its landmark, and open a featured champion profile to stamp it.
- **Atlas Challenge** is a five-round landscape quiz. Guess on the map, reveal an optional champion hint, and review your answers at the end.
- **Rift Quiz** gives you five rounds to identify champions from ability, passive, and lore clues. A correct answer awards two points, or one after revealing the extra hint.
- **Minion Rush** is a clicker with selectable champions, charged abilities, and three gold-funded upgrades. Defeat each wave’s cannon within nine seconds to earn its gold and the wave bonus. Your champion and progress are saved in your browser.
- **Champions** includes name search, pagination, and an individual page with a biography and abilities.
- **Champion Compare** shows six level-one stats side by side and lets you take either champion into a selected Draft Lab slot.
- **Draft Lab** lets you build two five-champion teams without duplicate picks, review their champion classes, and save the lineups in your browser.
- **Draft Arena** is a first-to-two-wins match for custom or practice teams. Choose Engage, Poke, or Protect each round. After the match, use **Match Replay** to step through the moves or **What if?** to compare a different Blue Side tactic against the same Red Side tactic.
- **Items** shows purchasable entries listed for Summoner’s Rift, including mode variants. Search by name or load more items.
- **Zaun Black Market** offers three contracts. Build within a gold budget and three item slots, then submit your build to see which goals it meets.
- **Summoner Spells** lists spells available in the classic mode and shows cooldowns and unlock levels.
- **Esports** presents the Worlds 2026 final result and features a sourced Faker profile with career milestones and match footage.

## Sources

The three catalogs use the English `en_US` data and artwork from [Riot Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon), pinned to patch `16.23.1`. The Worlds result is a snapshot sourced from [LoL Esports](https://lolesports.com/en-US?event=worlds).

The [Runeterra map](https://map.leagueoflegends.com/en_US) and regional illustrations are by Riot Games. The project uses the map preview distributed by [Mad Makers](https://riot-mmo.mad-makers.fr/credits) and regional artwork archived by [VRC.LOL](https://vrc.lol/league/regions). Regional champion selections follow [Riot Universe](https://universe.leagueoflegends.com/en_US/).

Companion ability audio is excerpted from Riot Games’ [official champion demonstrations](https://www.leagueoflegends.com/en-us/champions/). The chibi sprites are original fan illustrations generated for the atlas.

## Deployment

Import this repository into Vercel with the Vite preset. The build command is `pnpm build` and the output directory is `dist`. The included Vercel rewrite lets React Router handle direct requests such as `/champions/Ahri`. No API keys are needed to run the current version.

This is an unofficial fan project. Game data and artwork belong to Riot Games.
