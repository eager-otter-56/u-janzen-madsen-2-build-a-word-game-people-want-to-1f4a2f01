# Letter Volcano — a word game of eruptions

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/eager-otter-56/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/eager-otter-56/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

**Build words. Feed the eruption. Don't let the lava win.**

One 75-second run. Eight letter tiles sit at the foot of a volcano and the
lava is rising. Type or click tiles to build a word of 3+ letters, press
ENTER (or the LAUNCH button) and real words erupt for points and push the
lava back down. The twist: the gold-rimmed tiles in every rack hide one
**Volcano Word** — find it for ×2 points and a Mega Eruption — while the
plain tiles heat up, crack and **melt** back into the lava, bubbling up as
new letters. Combos multiply your next word, a wrong word breaks the combo,
Magma Surges make the lava rise fast, and at 100% lava the run ends.

## How to play

Open `game/index.html` from any static file server in desktop Chrome
(`node serve.ts` serves it on http://localhost:8080). No install, no network.

- **Type letters** or **click tiles** to build a word
- **ENTER** or the **LAUNCH** button launches it
- **BACKSPACE** undoes a letter, **ESC** clears, **P** pauses

## Hand in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. Node 22, standard
library only.

## License

MIT
