/* THEME: names, words, colors and your own sounds. */
window.GAME = window.GAME || {};
GAME.theme = {
  title: "Big Silly Run",
  ink: "#2b1838",
  colors: { tall: "#1ea7ff", wide: "#ff8a1f", bad: "#ff3d5a", mystery: "#9b5cff", squish: "#c4162f", stretch: "#19c37d", switch: "#ffc61a", gem: "#ff4fa0" },
  /* Use your own recordings: put a file in a "sounds" folder and write for example  gem: "sounds/ding.mp3" */
  sounds: {},
  words: {
    ready: "Slide to steer!",
    tap: "TAP TAP TAP!",
    smash: ["SMASH!", "KAPOW!", "CRUNCH!", "WHAM!"], wade: ["Splashy!", "Easy peasy!", "Head's up!"],
    ouch: ["Ouch!", "Oof!", "Bonk!", "Yikes!"], crash: "Too skinny!", glub: "Too short! Glub!", saved: "Boing! No harm done",
    popped: ["You shrank away!", "Poof!"], win: ["Big silly win!", "Kaboing!", "What a whopper!", "Superb!"]
  }
};
