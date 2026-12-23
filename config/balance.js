/* BALANCE: the numbers that make the game easier or harder. */
window.GAME = window.GAME || {};
GAME.balance = {
  start: { tall: 10, wide: 10 },     // everyone starts with this, plus what their character brings
  speed: 8.6, speedPerLevel: 0.14, speedMax: 12,
  levelsPerWorld: 2,                 // a new world every 2 levels

  /* GATES. The numbers on them grow a little every level. */
  gate: { low: 6, high: 14, growPerLevel: 0.06, growMax: 3 },
  mysteryGood: 0.65,                 // how often a ? gate is a good surprise
  food: 2,                           // what one carrot or cupcake gives you

  /* BUMPS: what a hammer, spinner, zapper or prickly thing costs you */
  bump: { base: 4, perLevel: 0.45, max: 22 },
  wallGems: 5,                       // gems hidden inside every wall and pool, for those who are wide or tall enough
  wallAt: 0.55,                      // 0 = walls and pools are easy, 1 = you must pick perfectly

  /* THE BOSS */
  boss: { seconds: 3.4, perTap: 0.07, leak: 0.1, tapBonus: 0.5, topAt: 1.22 },   // topAt: how big a perfect run must be for x10 (lower = easier)

  /* HOW BIG BODIES GET. height goes from low to low + grow, slower and slower. */
  body: { low: 1.7, grow: 6.4, tallEase: 135, wideEase: 110 },

  /* THE SHOP */
  boosts: {
    tall: { name: "Start taller", each: 3, max: 6, price: 150 },   // price doubles after each one
    wide: { name: "Start wider",  each: 3, max: 6, price: 150 }
  }
};
