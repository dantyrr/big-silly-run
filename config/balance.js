/* BALANCE: the numbers that make the game easier or harder. */
window.GAME = window.GAME || {};
GAME.balance = {
  start: { tall: 10, wide: 10 },     // everyone starts with this, plus what their character brings
  speed: 8.6, speedPerLevel: 0.14, speedMax: 12,
  levelsPerWorld: 2,                 // a new world every 2 levels

  /* GATES. The numbers on them grow a little every level. */
  gate: { low: 6, high: 14, growPerLevel: 0.06, growMax: 3 },
  mysteryGood: 0.65,                 // how often a ? gate is a good surprise
  switchGates: 2,                    // SWITCH gates in one level: 1 from level 2, up to this many from level 6 (0 = none)
  food: 2,                           // what one carrot or cupcake gives you

  /* BUMPS: what a hammer, spinner, zapper or prickly thing costs you */
  bump: { base: 4, perLevel: 0.45, max: 22 },
  wallGems: 5,                       // gems hidden inside every wall and pool, for those who are wide or tall enough
  wallAt: 0.55,                      // 0 = walls and pools are easy, 1 = you must pick perfectly

  /* THE BOSS */
  boss: {
    seconds: 3.4,                    // how long you can tap
    perTap: 0.07, leak: 0.1, leakHigh: 0.6,   // each tap fills the bar a little. It leaks, and leaks faster when it is nearly full
    tapBonus: 0.5,                   // a full bar makes the punch this much stronger (.5 = half again)
    topAt: 1.45,                     // punch power needed for x10, next to the size of a perfect run (lower = easier)
    curve: 1.25                      // higher = the middle numbers get harder too
  },

  /* HOW BIG BODIES GET. height goes from low to low + grow, slower and slower. */
  body: { low: 0.8, grow: 9.2, tallEase: 105, wideEase: 95, wideLift: 0.16 },   // wideLift = getting wide also makes you look this much taller

  /* THE SHOP */
  boosts: {
    tall: { name: "Start taller", each: 3, max: 6, price: 150 },   // price doubles after each one
    wide: { name: "Start wider",  each: 3, max: 6, price: 150 }
  }
};
