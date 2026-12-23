/* THE RUNNERS. How each one looks when they grow is drawn in src/runners.js.
   tall, wide = extra size at the start. perk = what they are good at:
   reach (grabs gems from farther), smash (counts as wider at walls), sees (? gates show what's inside), shield (free bumps),
   punch (stronger boss punch), soft (bumps cost less, .5 = half), fly (flies over pools), tallGain (tall gates give more)
   names = what they are called as they get bigger. shortLegs = tiny quick steps. up = the camera stands further back (normally 1.34), to see past a big head. peek = how far the head turns away from you (3.14 = all the way). stretch = the thinnest and the fattest a body can be pulled (1 = normal). see = how see-through a big body gets in front of the next gate (0.01 = not at all, 1 = invisible, normally .5). */
GAME.characters = {
  larry: { name: "Long Larry", she: false, tall: 5, wide: 0, stretch: [.24, 2.6], perk: { reach: 2.3 }, power: "Long arms grab gems from far away", text: "Only his arms and legs grow. The rest of him stays put.",
    names: ["Regular Larry", "Lanky Larry", "Looong Larry", "Ladder Larry", "LAMPPOST LARRY"] },
  betty: { name: "Buff Betty", she: true, tall: 0, wide: 5, see: .62, stretch: [.2, 1.85], perk: { punch: 1.2 }, power: "Super punch against the boss", text: "She just gets stronger, and stronger, and stronger.",
    names: ["Betty", "Gym Betty", "Buff Betty", "Beast Betty", "BETTY THE MOUNTAIN"] },
  henry: { name: "Harry Henry", she: false, tall: 0, wide: 2, see: .62, stretch: [.2, 1.6], perk: { smash: 1.6 }, power: "Smashes walls that are too big for others", text: "The bigger he gets, the hairier he gets. And then...",
    names: ["Office Henry", "Hairy Henry", "Chimpy Henry", "GORILLA HENRY", "KING HENRY"] },
  dana: { name: "Dragon Dana", she: true, tall: 2, wide: 0, see: .62, stretch: [.2, 1.9], perk: { fly: true }, power: "Flies right over pools", text: "Is that a tail? Are those WINGS?",
    names: ["Dana", "Scaly Dana", "Dragony Dana", "DRAGON DANA", "DANA THE MIGHTY"] },
  ned: { name: "Noggin Ned", she: false, tall: 0, wide: 0, shortLegs: true, up: 1.5, peek: 2.0, see: .74, stretch: [.2, 1.62], perk: { sees: true }, power: "So smart he sees inside ? gates", text: "Big ideas need a big, big head.",
    names: ["Ned", "Noggin Ned", "Big Brain Ned", "Planet Ned", "NED THE MOON"] },
  bev: { name: "Beehive Bev", she: true, tall: 3, wide: 0, shortLegs: true, stretch: [.32, 2.3], perk: { soft: 0.5 }, power: "Bouncy hair, so bumps cost half", text: "Her hair goes up. And up. And UP.",
    names: ["Bev", "Bouffant Bev", "Beehive Bev", "Skyscraper Bev", "BEV THE TOWER"] },
  mo: { name: "Mustache Mo", she: false, tall: 0, wide: 3, stretch: [.3, 1.35], perk: { shield: 2 }, power: "His mustache blocks the first 2 bumps", text: "His mustache gets so big that it does the walking.",
    names: ["Mild Mo", "Mustache Mo", "Handlebar Mo", "Walrus Mo", "MO THE MAGNIFICENT"] },
  gina: { name: "Giraffe Gina", she: true, tall: 4, wide: 0, shortLegs: true, stretch: [.32, 2.6], perk: { tallGain: 1.25 }, power: "Tall gates give her a quarter extra", text: "How's the weather up there, Gina?",
    names: ["Gina", "Stretchy Gina", "Spotty Gina", "GIRAFFE GINA", "GINA OF THE CLOUDS"] }
};
GAME.nameAt = [0, 45, 90, 150, 230];   // tall + wide needed for each of the five names
