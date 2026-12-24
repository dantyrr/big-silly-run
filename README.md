# Big Silly Run

**▶ Play it here: https://dantyrr.github.io/big-silly-run/**

![All eight runners, before and after growing](docs/runners.jpg)

A cartoon race with squishy 3D runners. Run, pick your gates, and grow into something very, very silly. For 1 or 2 players, on a phone, tablet or computer.
No ads. Nothing to buy with real money. Works with no internet.

![The home screen, Long Larry before and after a SWITCH gate, and a very wide Noggin Ned at the boss](docs/screens.jpg)

## How to play

1. Pick a runner and press **Play**.
2. **Slide your finger** left and right to steer. On a computer, use the mouse, the arrow keys, or A and D.
3. Run through the gates that make you bigger.
   - **Blue ↕** makes you taller. **Orange ↔** makes you wider. **Red** with a minus makes you smaller.
   - **Tall only** pulls you up like taffy, as thin as a toothpick. **Wide only** pulls you apart like a pancake. Do both to get big all over.
   - **Dark red SQUISH** pushes some of your height out to the sides. **Green STRETCH** pulls some of your width up into height.
   - **Yellow SWITCH** swaps your height and your width. It's handy when the next wall or pool needs the other one.
   - **Purple ?** is a surprise, and about 2 out of 3 are good.
4. Watch the message at the bottom. **Walls** need you to be wide enough. **Pools** need you to be tall enough.
5. At the end there is a boss. **Tap as fast as you can** to wind up your punch, and send it flying down the rainbow. The number next to the bar shows how far it would go right now.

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
- The boss lands on a number from x1 to x10. **Your gems × that number = what you win.**
- How far it flies depends on your punch power, which is your size plus your taps. The card at the end shows both, and how much power x10 needs.
- **x10 is rare on purpose.** It takes nearly perfect gates and very fast tapping. The bar leaks, and it leaks faster when it is nearly full.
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
| `config/balance.js` | Speed, gate numbers, how much bumps cost, how hard x10 is (`topAt`, lower is easier), how big bodies get (`grow`), how many SWITCH gates a level has (`switchGates`), prices |
| `config/theme.js` | Title, words, colors, your own sound files |
| `data/characters.js` | Names, powers, the five names each runner gets, how thin and how wide each one can be pulled (`stretch`), and how see-through big ones get in front of a gate (`see`) |
| `data/worlds.js` | The five worlds |
| `data/hats.js` | Hats and prices |
| `data/music.js` | The songs, as notes |

After a change, run `node tools/pack.js`. It rebuilds the single file and the offline list.
`node tools/bots.js` lets robots play a few hundred runs, to check that the levels are still fair.

## Made with

Everything in this game is made by code: the runners, pictures, sounds and music.

- **The runners** are real 3D models. They are sculpted like clay in `art/models.py` and saved in `models/`. The game puts them together in `src/bodies.js` and draws them live with `src/clay.js`, so arms, legs, necks and mustaches can stretch without any joins.
- **The bosses, gems, obstacles, scenery, hills and clouds** are sculpted in `art/props.py` and photographed in [Blender](https://www.blender.org/). The finished pictures are in `pics/`.
- On a very old device without 3D, the game uses simple pen drawings instead (`src/runners.js` and `src/things.js`).
- **Fonts:** Ranchers and Nunito (Open Font License, the licenses are in `fonts/`).

You only need this to change how things look. It uses Python 3 with `pip install bpy==5.2.6 numpy scikit-image pillow`:

```
python art/models.py             # sculpts the runners and hats again
python art/props.py photos       # takes all the pictures again (about an hour)
python art/pack_pics.py photos   # makes them small and puts them in pics/
node tools/pack.js
```

Add names to do just a few, for example `python art/models.py ned` or `python art/props.py photos "boss crab false"`.
