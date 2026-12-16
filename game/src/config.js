// The Midnight Signal Box — scene catalogue.
// Every scene is drawn twice from one render function: panel A "as it was"
// and panel B "as it is now". A difference is data: where it sits in panel
// coordinates (596 x 520), how generous its click radius is, and the story
// beat the player uncovers when they find it. The renderer reads the same
// ids to decide what changed between the two panels.

export const PANEL = { w: 596, h: 520 };
export const LAYOUT = {
  width: 1280,
  height: 720,
  hudH: 92,
  panelY: 116,
  panelAX: 24,
  panelBX: 660,
  footerY: 644,
};

export const SCENES = [
  {
    id: 'platform',
    name: 'Scene 1 · Platform Three at Dusk',
    before: '11:58 PM — the last train waits',
    after: '12:07 AM — something has changed',
    seconds: 150,
    intro: 'The night express is nine minutes older. Five things moved.',
    differences: [
      { id: 'clock', x: 105, y: 205, r: 44, label: 'The station clock jumped from 11:58 to 12:07.' },
      { id: 'signal', x: 258, y: 148, r: 40, label: 'The signal dropped from green to red.' },
      { id: 'cat', x: 152, y: 402, r: 42, label: 'Marmalade the platform cat has vanished from the bench.' },
      { id: 'bunting', x: 445, y: 175, r: 50, label: 'The bunting bulbs over the train changed their colour order.' },
      { id: 'poster', x: 174, y: 317, r: 42, label: 'The refreshment poster now advertises pie, not tea.' },
    ],
  },
  {
    id: 'signalbox',
    name: 'Scene 2 · Inside the Signal Box',
    before: '11:59 PM — all levers set',
    after: '12:06 AM — the box was visited',
    seconds: 180,
    intro: 'Someone worked the frame while the signalman made tea. Seven traces.',
    differences: [
      { id: 'windowTrain', x: 300, y: 168, r: 52, label: 'One lit window of the train outside went dark.' },
      { id: 'diagramLight', x: 108, y: 182, r: 40, label: 'A track-circuit light on the diagram went dark.' },
      { id: 'calendar', x: 502, y: 148, r: 42, label: 'The calendar page turned from the 16th to the 17th.' },
      { id: 'telephone', x: 472, y: 326, r: 44, label: 'The telephone receiver is off its cradle.' },
      { id: 'mug', x: 150, y: 362, r: 42, label: 'The mug on the side table changed from teal to red.' },
      { id: 'lever', x: 212, y: 438, r: 46, label: 'Lever 3 was pulled while nobody watched.' },
      { id: 'boxCat', x: 522, y: 440, r: 42, label: 'The box cat raised a paw at the visitor.' },
    ],
  },
  {
    id: 'carriage',
    name: 'Scene 3 · The Night Express Carriage',
    before: '12:01 AM — passengers asleep',
    after: '12:19 AM — the conductor\'s round',
    seconds: 210,
    intro: 'Eighteen quiet minutes in a sleeping carriage. Nine small thefts of order.',
    differences: [
      { id: 'moon', x: 118, y: 168, r: 44, label: 'The moon in the first window waned to a crescent.' },
      { id: 'rackCase', x: 318, y: 96, r: 46, label: 'The green case on the luggage rack turned burgundy.' },
      { id: 'strap', x: 452, y: 150, r: 40, label: 'The middle hanging strap turned crimson.' },
      { id: 'headline', x: 168, y: 330, r: 50, label: 'The newspaper headline changed overnight.' },
      { id: 'feather', x: 322, y: 290, r: 42, label: 'The feather in the lady\'s hat changed colour.' },
      { id: 'teacup', x: 408, y: 386, r: 42, label: 'A second teacup joined the table.' },
      { id: 'flower', x: 512, y: 352, r: 40, label: 'The table flower opened — or was swapped.' },
      { id: 'ticket', x: 556, y: 446, r: 42, label: 'The conductor punched the ticket in his hand.' },
      { id: 'underCat', x: 96, y: 462, r: 44, label: 'Eyes opened under the seat: Marmalade stowed away.' },
    ],
  },
];

export const SCORE = {
  findBase: 100,
  comboStep: 25,
  wrongPenaltySeconds: 5,
  hintCost: 60,
  hintsPerScene: 3,
};
