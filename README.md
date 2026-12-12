# RIFT INTELLIGENCE

RIFT INTELLIGENCE is a League of Legends draft planner for Summoner’s Rift. Enter picks and bans as your draft unfolds to see how the teams match up. For supported champions, the app recommends what to buy, which runes to take and why those choices fit both your lane and your role in teamfights.

The app is built for Malaysian players first. The interface, matchup notes and build explanations are written in conversational Malaysian Malay. Champions, abilities, items and runes keep their official English names so you can find them in game.

## What works today

| Feature | What you can do |
| --- | --- |
| Draft board | Draft both sides of a 5v5 with any of the 173 champions in the bundled roster. Search by name or alias, add bans, replace picks and swap positions. You can start analysing a draft with open slots. |
| Team analysis | Compare damage profiles, engage, peel and other strengths across 12 categories. See which threats to play around and how each team can approach a fight. |
| Personal champion pool | Set your role and mastery for each pick. Open **Suggestion pick** to see the full role roster ranked by fit with both teams. The three tiers are **Sangat sesuai** (strong fit), **Sesuai** (viable) and **Kurang sesuai** (weaker fit). Champions outside your pool can rank first. Mastery and playstyle break ties in draft fit. Each suggestion explains how it fits the allies and opponents already picked. Switch to **Pool aku** to stick to your own champions. |
| Builds and runes | Get a purchase order, boots, rune page, stat shards and summoner spells as soon as you select a supported champion. See why a choice fits, when to switch and how the advice changes with the draft. You can optionally select up to three playstyle preferences per champion. |
| Item comparison | Each purchase inherits the completed items in the preceding slots, including alternatives you choose. Compare both items with the same rune page or compare two valid rune pages with the same item, level and target. Change an assumption such as target magic resistance and see how it affects the abilities modelled for your champion. |

**Coverage depends on the dataset.** Skill simulations and detailed rune comparisons are available on **16.23.1** for **Twisted Fate, Sett, Viktor, Jhin, Miss Fortune and Xayah**. The bundled **16.24.1** snapshot adds newer roster and static data. Both snapshots work offline after setup. Draft scores reflect curated matchup judgments and should be read as guidance rather than win probabilities.

All 173 champions on 16.23.1 and 16.24.1 have a draft-aware shopping list. Open **Build & rune** to see your lane plan, teamfight assignment and when to change it. The advisor combines a champion-specific ability interaction with role, allies, threats and your playstyle. A partial draft gets a provisional plan. Support keeps a slot for its quest item.

Select a purchase to compare its price, item stats and trade-offs against alternatives, then try a replacement. The comparison uses the same preceding purchases for both options. For example, Leona can prioritise Knight’s Vow to protect a single carry or Locket of the Iron Solari against area damage. The inventory table sums listed stats and excludes conditional passives. Ability-level simulations use the six reviewed profiles above.

## Run it locally

You need [Node.js 22.18 or later](https://nodejs.org/en/download) with npm and an internet connection for the first dependency install. No Riot account or API key is required.

**On Windows**

1. On the repository page, choose **Code → Download ZIP** and extract the archive.
2. Open the extracted project folder and double-click **Launch RIFT.cmd**. On the first run it installs the dependencies, then opens the [local draft room](http://127.0.0.1:5173/) in your browser.
3. Keep the launcher window open while you play with the draft. Press **Ctrl+C** in that window to stop the server.

**From a terminal**

```sh
git clone https://github.com/notsyhmi-jpg/RIFT-INTELLIGENCE.git
cd RIFT-INTELLIGENCE
npm ci
npm run dev
```

Open the local address printed in the terminal. Your draft, pool, mastery and preferences are saved in that browser. Use the same browser, address and port next time to pick up where you left off.

## Try your first draft

1. For this walkthrough, use dataset **16.23.1**. You can check it under **Data & sumber → Patch untuk draft**.
2. In the draft room, select **Mid** as your role. Search for **TF** and pick **Twisted Fate**. Click the opposing Mid slot and pick **Zed**.
3. Open **Matchup** to see why spending Gold Card changes how safely you can face Zed. Open **Build & rune** for the recommended purchase order and rune page. Add enemy and allied picks to see how the teamfight advice develops.
4. Select the fourth item to compare purchases with the first three already equipped. Use **Banding rune** to test the suggested page against its alternative. For item details, open **Banding stat & kiraan skill** (compare stats and ability calculations). Change the target’s magic resistance to compare the two purchases under the same conditions.

## Development and project notes

The app uses React, TypeScript and Vite. Run `npm test` for the engine tests, `npm run build` to type-check and build the static app into `dist/`, and `npm run preview` to try that build locally.

For a champion-by-champion breakdown of supported calculations and known gaps, see the [project status](PROJECT_STATUS.md). Patch provenance and verification details are in the [data source notes](DATA_SOURCES.md). Both documents are in Malay.

RIFT INTELLIGENCE is an independent fan project for manual draft preparation and theorycrafting. Riot Games does not endorse it. The app has been built and tested locally. Riot Developer Portal registration and audit are pending. [Riot developer policies](https://developer.riotgames.com/policies/general) · [League of Legends developer documentation](https://developer.riotgames.com/docs/lol)
