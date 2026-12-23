/* MUSIC. Written as notes, played by the browser. Each row is 16 half-beats, null = rest.
   Numbers are piano keys (60 = middle C). bass = low notes, chords = [several keys at once], lead = the tune. */
GAME.music = {
  home: {
    bpm: 104, voice: "square",
    bass:   [[36, null, 43, null, 36, null, 43, null, 41, null, 48, null, 43, null, 38, null], [45, null, 40, null, 45, null, 40, null, 41, null, 43, null, 36, null, 43, null]],
    chords: [[null, null, [60, 64, 67], null, null, null, [60, 64, 67], null, null, null, [60, 65, 69], null, null, null, [59, 62, 67], null], [null, null, [60, 64, 69], null, null, null, [60, 64, 69], null, null, null, [60, 65, 69], null, null, null, [60, 64, 67], null]],
    lead:   [[72, null, 76, null, 79, null, 76, 74, 72, null, 69, null, 71, null, null, null], [72, null, 72, 74, 76, null, 72, null, 69, null, 71, null, 72, null, null, null]],
    kick: "x.......x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.xx"
  },
  run: {
    bpm: 138, voice: "square",
    bass:   [[36, null, 36, 43, null, 36, 43, null, 41, null, 41, 48, null, 41, 48, null], [43, null, 43, 50, null, 43, 50, null, 36, null, 36, 43, null, 43, 40, 38], [45, null, 45, 52, null, 45, 52, null, 41, null, 41, 48, null, 41, 48, null], [43, null, 43, 50, null, 43, 47, null, 36, null, 43, null, 36, null, null, null]],
    chords: [[null, null, [60, 64, 67], null, null, null, [60, 64, 67], null, null, null, [60, 65, 69], null, null, null, [60, 65, 69], null], [null, null, [59, 62, 67], null, null, null, [59, 62, 67], null, null, null, [60, 64, 67], null, null, null, [60, 64, 67], null], [null, null, [60, 64, 69], null, null, null, [60, 64, 69], null, null, null, [60, 65, 69], null, null, null, [60, 65, 69], null], [null, null, [59, 62, 67], null, null, null, [59, 62, 67], null, null, null, [60, 64, 67], null, [60, 64, 67], null, null, null]],
    lead:   [[76, null, 79, 76, null, 72, null, 74, 77, null, 81, 77, null, 74, null, null], [74, null, 79, 74, null, 71, null, 72, 76, null, 74, 72, null, 67, null, null], [76, null, 76, 77, null, 76, null, 72, 77, null, 77, 79, null, 77, null, 74], [79, null, 77, null, 76, null, 74, null, 72, null, 79, null, 84, null, null, null]],
    kick: "x...x...x...x...", snare: "....x.......x..x", hat: "x.x.x.x.x.x.x.x."
  },
  jungle: {
    bpm: 128, voice: "triangle",
    bass:   [[38, null, null, 38, null, null, 45, null, 38, null, null, 38, null, 41, 43, null], [38, null, null, 38, null, null, 45, null, 43, null, null, 43, null, 41, 36, null]],
    chords: [[null, null, null, [62, 65, 69], null, null, [62, 65, 69], null, null, null, null, [62, 65, 69], null, null, null, null], [null, null, null, [62, 65, 69], null, null, [62, 65, 69], null, null, null, null, [62, 67, 71], null, null, null, null]],
    lead:   [[74, null, null, 77, null, 74, 72, null, 74, null, null, null, 69, null, 72, null], [74, null, null, 77, null, 79, 81, null, 79, null, 77, null, 74, null, null, null], [81, null, 79, null, 77, null, 79, 77, 74, null, null, null, 72, null, 69, null], [74, null, null, 72, null, 69, 67, null, 69, null, null, null, 74, null, null, null]],
    kick: "x..x..x.x..x..x.", snare: "....x..x....x.x.", hat: "xxx.xxx.xxx.xxx."
  },
  space: {
    bpm: 132, voice: "sawtooth",
    bass:   [[33, 33, 45, 33, 33, 45, 33, 45, 33, 33, 45, 33, 33, 45, 43, 45], [29, 29, 41, 29, 29, 41, 29, 41, 31, 31, 43, 31, 31, 43, 31, 43]],
    chords: [[[57, 60, 64], null, null, null, null, null, null, null, [57, 60, 64], null, null, null, null, null, null, null], [[57, 60, 65], null, null, null, null, null, null, null, [55, 59, 62], null, null, null, null, null, null, null]],
    lead:   [[69, null, 72, null, 76, null, 81, null, 79, null, 76, null, 72, null, 76, null], [77, null, 76, null, 72, null, 69, null, 71, null, 74, null, 79, null, null, null], [81, null, null, 84, null, null, 81, null, 79, null, null, 76, null, null, 72, null], [77, null, null, 81, null, null, 77, null, 79, null, 83, null, 86, null, null, null]],
    kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x."
  }
};
