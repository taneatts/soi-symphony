// The short scenes around the cooking: who says what, when, and what the street does. Seconds on the left.
// shot: where the camera goes (scene.js film). set: the street (scene.js update). sound: a method of the band (song.js). say: [who, words], null to clear.
const ALL = [true, true, true, true, true], NONE = [false, false, false, false, false], GRANDPA = 3;
export const NAME = { grandpa: 'Grandpa', you: 'You' };
export const PARTY = { playing: ALL, crowd: 18, dance: true, festive: true, mood: .8, hush: 0, lamp: 1, stay: -1 };

// Before the first night
export const OPENING = [
  [0, { shot: 'party', secs: 1.4, set: PARTY, sound: 'remember', say: ['', 'This soi used to sing every night.'] }],
  [3.4, { shot: 'grandpa', secs: 1.9, set: { playing: [false, false, false, true, false], crowd: 0, dance: false, festive: false, mood: 0, hush: 1, lamp: 0, stay: GRANDPA }, sound: 'windDown', say: ['', 'Then Grandpa put down his khaen,'] }],
  [4.9, { set: { playing: NONE } }], // he lowers it (props.js)
  [6.7, { shot: 'cook', secs: 2.3, set: { stay: -1 }, sound: 'crickets', arg: 5, say: ['', 'and the street went quiet.'] }],
  [9.2, { say: ['', 'Tonight, you open his old cart.'] }],
  [9.9, { set: { lamp: 1 }, sound: 'ignite' }],
  [12, { say: null }]
];

// After the tom yum, in the dark. The clock is the song: five bars without notes, so all of it has to end before the next food falls.
const AWAY = [[8, { shot: 'cook', secs: 1.25 }], [9.2, {}]];
export const TASTE = [[0, { shot: 'grandpa', secs: 1.5 }], [.8, { say: ['grandpa', 'Who taught you my tom yum?'] }], [2.8, { say: ['you', 'You did, Grandpa.'] }], [4.7, { say: null }], ...AWAY];
export const SALTY = [[0, { shot: 'grandpa', secs: 1.5 }], [.8, { say: ['grandpa', 'Too salty. Just like my first one.'] }], [3.1, { say: ['you', 'Then play, while I fix it.'] }], [4.9, { say: null }], ...AWAY];

// The next night
export const TO_THE_FAIR = [
  [0, { shot: 'fair', secs: 0, set: { ...PARTY, playing: NONE, dance: false, crowd: 6, stay: GRANDPA }, sound: 'distant', arg: 6, say: ['', 'The next night, the temple fair sends for you.'] }],
  [.7, { fire: 1 }], [1.5, { fire: .8 }], [2.5, { fire: 1.1 }],
  [3.3, { shot: 'cook', secs: 2.8, say: ['grandpa', 'They play fast here. Keep up, kid.'] }],
  [6.4, { say: null }]
];

// How each night ends, over the dancing
export const ENDINGS = [
  [[0, { shot: 'party', secs: 2.6 }], [2.9, { say: ['grandpa', 'Same time tomorrow?'] }], [5.8, { say: null }], [6.5, {}]],
  [[0, { shot: 'party', secs: 2.6 }], [2.9, { say: ['grandpa', 'The cart is yours now. I have a band to run.'] }], [6.6, { say: null }], [7.3, {}]]
];
