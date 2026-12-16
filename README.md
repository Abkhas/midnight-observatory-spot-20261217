# The Midnight Observatory — wager on a clean plate, or Sister Umbra eclipses the last 7

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/midnight-observatory-spot-20261217/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/midnight-observatory-spot-20261217/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Wager 180 star-silver on a clean plate — or Sister Umbra, the Eclipse
Forger, eclipses the last 7.**

The observatory binds **2,304 plates** — 16 domes × 12 nights × 12 lenses —
every night painted twice, the second painting forged by **Sister Umbra**
in **14 places**: **32,256 differences** across **126 kinds** (18
catalogued objects × 7 ways she forges them: re-dyed, eclipsed away,
mirrored, grown or shrunk, set drifting, miscounted, tilted). The cover
counter is computed from the generator data at runtime and reads
**32,256 / 32,256 DIFFERENCES PROVEN**.

Every hunt is a priced decision. Before the plate you **wager** 0, 70 or
180 silver: a clean plate (no wrong click, Umbra eclipses at most one)
refunds the wager doubled and grows your **chain multiplier** (×1..×4); a
sloppy plate forfeits the wager and breaks the chain. The **forecast
card** names tomorrow's forgery family, so the wager is placed with eyes
open. Finds pay 55 silver × streak × chain plus the dome's risk bonus;
the **moonlens** (64) circles one region, the **chart crew** (28) names a
kind and its row and buys 25 seconds, a **comet flare** (124) freezes
Umbra for 40 seconds, and guessing is free — but a wrong click costs 40
silver, 8 seconds, the streak and the wager's clean status. Umbra races
the eclipse timer and eclipses an unclaimed forgery on schedule
(eclipsed-away kinds first); eclipsed kinds are struck through in the
eclipse log. You choose the next dome from the board: Quiet Zenith (Umbra
every 30s), Meridian Watch (20s, finds +35%, tools +25%) or Eclipse Rush
(14s, finds +70%, tools +60%, drifted kinds creep). Kinds bite back:
mirrored kinds pay half without the moonlens, re-dyed kinds punish cold
guesses, drifted kinds move their click ring, resized kinds pay bonus
seconds, miscounted kinds change their orbiting spark count. Proving all
126 kinds on the eclipse chart pays 900 silver back into the economy.

Every count is derived and audited in code — `node tools/verify.mjs`
regenerates all 2,304 plates and proves 32,256 differences, 126 kinds,
each with a plate id, a kind, a distinct drawn object and in-plate
coordinates: `plates=2304 differences=32256 kinds=126 perPlate=14` —
VERIFY OK. The eclipse chart regenerates the real per-kind counts
(255–257 each) on screen.

Play: serve the folder and open `game/index.html` in desktop Chrome.
Click either twin to mark a forgery · W wager · 1 moonlens · 2 chart crew ·
3 comet flare · 4 guess free · B dome board · L eclipse chart · H hunt ·
N next plate.

MIT licensed. Original art, names and code; no assets, no network.
