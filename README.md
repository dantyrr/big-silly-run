# Big Silly Run

**▶ Play it here: https://dantyrr.github.io/big-silly-run/**

![All eight runners, before and after growing](docs/runners.jpg)

Run, pick your gates, and grow into something very, very silly. For 1 or 2 players, on a phone, tablet or computer.
No ads. Nothing to buy with real money. Works with no internet.

![The home screen, a run, a boss and Mustache Mo in space](docs/screens.jpg)

## How to play

1. Pick a runner and press **Play**.
2. **Slide your finger** left and right to steer. On a computer, use the mouse, the arrow keys, or A and D.
3. Run through the gates that make you bigger.
   - **Blue ↕** changes how tall you are. **Orange ↔** changes how wide you are. **Red** makes you smaller.
   - **Purple ?** is a surprise, and about 2 out of 3 are good. **Green** turns tall into wide, or wide into tall.
4. Watch the message at the bottom. **Walls** need you to be wide enough. **Pools** need you to be tall enough.
5. At the end there is a boss. **Tap as fast as you can**, and send it flying down the rainbow.

**2 Players** splits the screen in half. Each player steers on their own half. On a keyboard, player 1 uses A and D and taps W, and player 2 uses the left and right arrows and taps the up arrow. Most gems wins.

## The runners

| | What happens as they grow | Special power |
|---|---|---|
| **Long Larry** | Only his arms and legs grow | Grabs gems from far away |
| **Buff Betty** | More and more muscles | Punches the boss harder |
| **Harry Henry** | Slowly turns into a gorilla | Smashes walls that are too big for others |
| **Dragon Dana** | Scales, a tail, horns and wings | Flies over pools |
| **Noggin Ned** | His head gets enormous | Sees what is inside ? gates |
| **Beehive Bev** | Her hair becomes a tower | Bumps only cost half |
| **Mustache Mo** | His mustache starts doing the walking | The first 2 bumps are free |
| **Giraffe Gina** | Her neck goes up and up | Tall gates give a quarter extra |

On the home screen, drag your finger on the runner to stretch them.

## How the gems work

- Pick up gems while you run. Smashing a wall or wading through a pool gives you 5 more.
- The boss lands on a number from x1 to x10. **Your gems × that number = what you win.** The bigger you are, the farther it flies.
- If you shrink away to nothing, you keep the gems you picked up.
- In the shop, gems buy hats (just for looks) and head starts (you begin every run a bit taller or wider).

## Put it on a phone or tablet

Open the link once while you have internet. Then:

- **iPhone or iPad (Safari):** tap Share, then **Add to Home Screen**.
- **Android (Chrome):** tap the three dots, then **Add to Home screen** or **Install app**.

Open it from the new icon once while you are still online. After that it works with no internet.

You can also download [`dist/big-silly-run.html`](dist/big-silly-run.html). It is the whole game in one file, and opens in the browser on any computer.

## Change things

Everything you may want to change is plain text:

| File | What is in it |
|---|---|
| `config/balance.js` | Speed, gate numbers, how much bumps cost, prices |
| `config/theme.js` | Title, words, colors, your own sound files |
| `data/characters.js` | Names, powers and the five names each runner gets |
| `data/worlds.js` | The five worlds |
| `data/hats.js` | Hats and prices |
| `data/music.js` | The songs, as notes |

After a change, run `node tools/pack.js`. It rebuilds the single file and the offline list.
`node tools/bots.js` lets robots play a few hundred runs, to check that the levels are still fair.

## Made with

[three.js](https://threejs.org) (MIT license) for the 3D, and the fonts Lilita One and Nunito (Open Font License). The licenses are in `lib/` and `fonts/`. All shapes, sounds and music are made by the game's own code.
