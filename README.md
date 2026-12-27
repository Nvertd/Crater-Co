# Crater Co

An online dice game for 2 to 4 friends or bots, made by Nvertd with Claude. Roll the dice, collect credits,
and be the first to finish all four projects of your moon colony.
The host can instead set a number of credits: the first to hold that many wins.

A switch in the room turns on the second edition: a market that keeps changing, two dice from the start, and
twenty landmarks to share. The first to build three of them wins.

Play: https://nvertd.github.io/Crater-Co/

## Credit

The dice economy is inspired by **Machi Koro** and **Machi Koro 2**, designed by **Masao Suganuma**. Crater Co is an
unofficial, independent game with its own name, theme, artwork, wording and code. It is not affiliated
with or endorsed by the makers of Machi Koro. If you enjoy it, please buy the original.

## Now

- 2 to 4 players. Two editions, and three ways to win: projects or landmarks, or a number of credits.
- Bots fill empty seats, at five levels. **Advanced** has a slider for each trait behind a level.
- An earnings table for every player shows what each roll would bring right now.
- In English, Traditional Chinese and Japanese.
- Rooms open by link, QR code or a 5-character code. There are no accounts. Whoever drops out returns to
  the same seat from the same browser, and play waits for them.
- Works on phones and computers, in dark or light mode.

## So far

Started on 22 December 2026. The earnings tables, winning by credits, bots and the second edition arrived the
same day. Since then phones got a roomier table, and dice fly in from whoever throws them.
Japanese joined English and Traditional Chinese on 27 December.

The icon beside the build number in the game opens the full change log.

## Next

Nothing is planned right now.

## How it is built

The page in `docs/` is served by GitHub Pages as it is, with no build step. A Cloudflare Worker with one
Durable Object per room rolls the dice and checks every move.

| File | What it does |
|---|---|
| `docs/game.js` | Rules, prices and payouts |
| `docs/room.js` | The referee: players, turns, timing |
| `docs/net.js` | Connection to the server |
| `docs/app.js`, `docs/style.css`, `docs/art.js` | Interface and drawings |
| `docs/addressbar.js` | Keeps the address bar hidden during a game on iPhones |
| `docs/hovertips.js` | Shows titles at once on hover |
| `docs/debuglog.js` | Debug mode's log, one entry per game |
| `docs/traits.js` | Bot traits, and the difficulty levels made of them |
| `docs/strings.js` | All text, in English, Traditional Chinese and Japanese |
| `docs/changes.js` | The change log. Give a new entry `build: 'new'` |
| `worker/bot.js` | The bots: five levels, and the human weaknesses of the lower ones |
| `worker/brain.js`, `worker/plan.js`, `worker/weights.js` | How a bot judges a position, trained by `tools/train-bot.js` |
| `worker/index.js` | Cloudflare wrapper around `room.js` |

    npm install
    npm run dev      # play locally, one tab per player
    npm test
    npm run stamp    # after every change in docs/, sets the build tag and names it in new change log entries

**Debug mode** (a switch when creating a room) records moves, connections and errors without names. The
host can save the log to `logs/` on the `debug-logs` branch.
