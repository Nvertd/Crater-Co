// All text lives here. Other languages come once the design has settled.
const STRINGS = {
  title: 'Crater Co', tagline: 'Roll the dice. Grow your moon colony.', madeBy: 'Dice economy inspired by Machi Koro, designed by Masao Suganuma.\nmade by {maker} with {claude}',
  toLight: 'Switch to light mode', toDark: 'Switch to dark mode',
  yourName: 'Your name', namePlaceholder: 'Name', nameRule: 'English letters and numbers, up to {n}', randomName: 'Random name', changePicture: 'Change picture', removePicture: 'Remove picture',
  createRoom: 'Create a room', roomCode: 'Room code', join: 'Join', joinRoom: 'Join room {code}', backTo: 'Back to room {code}',
  howTo: 'How to play', rulesShort: 'Rules', settings: 'Settings', save: 'Save', cancel: 'Cancel', close: 'Close', profile: 'Your profile', editProfile: 'Edit your profile',
  copyLink: 'Copy invite link', clickCopy: 'Click to copy link', copyCode: 'Copy room code', codeCopied: 'Room code copied', copied: 'Link copied', qrLabel: 'QR code that opens the invite link for room {code}',
  goesFirst: 'Who goes first', random: 'Random', host: 'Host', offline: 'Offline', openSeat: 'Open seat', removePlayer: 'Remove {name}',
  start: 'Start game', needPlayers: 'Invite at least one friend to start.', waitHost: 'Waiting for {name} to start the game.',
  debug: 'Debug mode', debugWhat: 'What debug mode does', debugOn: 'Debug', getLog: 'Debug log',
  debugInfo: 'Records moves, connections, errors and each player\u2019s browser, without names. Nothing is sent until the host saves the log to GitHub, where it is public.',
  logIntro: 'Everything recorded in this room so far. It will be public once saved.', logSave: 'Save to GitHub', logDownload: 'Download', logUpload: 'Open GitHub upload',
  logLong: 'This log is too long to hand over directly. Download it, then drop the file on the GitHub upload page.',

  yourTurn: 'Your turn', turnOf: '{name}\u2019s turn', extra: 'Doubles! One more turn',
  tapRoll: 'Tap the dice to roll', tapRoll2: 'Roll one die or two', rolling: 'Rolling\u2026', rolled: 'Rolled {n}',
  rollOne: 'Roll one die', rollTwo: 'Roll two dice', rollAgain: 'Roll again', keep: 'Keep {n}', choice: 'Tap the dice to roll again', theyChoose: 'Deciding whether to roll again',
  build: 'Build one thing', theyBuild: 'Choosing what to build', done: 'Build nothing', broke: 'Nothing affordable to build', confirm: 'Build', tapAgain: 'Tap again to build.',
  beaconPick: 'Tap the player who pays', theyBeacon: 'Choosing who pays', dockPick: 'Tap one of yours and one of theirs', theyDock: 'Choosing a swap', swap: 'Swap', noSwap: 'No swap',
  gotBank: '{name} earns {n}', gotFrom: '{to} takes {n} from {from}', gotNothing: '{from} has nothing left for {to}', gotParty: '{name} collects {n}', swapped: '{a} swapped {give} for {get}', built: '{name} built {card}',
  waiting: 'Waiting for {names} to rejoin', waitTitle: 'Waiting for players to rejoin', waitText: 'Play resumes when everyone is back.',
  works: 'Works on', type: 'Type', cost: 'Cost', leftNow: 'Left', owned: 'Owned', earnsNow: 'Each earns now', state: 'Status', unfinished: 'not built', credits: '{n} credits', left: '{n} left', town: 'Buildings of {name}', projects: 'Projects of {name}', finished: 'built',
  statsTitle: 'What each roll earns you', statsRoll: 'Roll', statsYou: 'You roll', statsOthers: 'Others roll',
  youWin: 'You win', wins: '{name} wins', winText: 'All four projects are finished', again: 'Play again', backToRoom: 'Back to room', seeBoard: 'See the table', result: 'Result', waitAgain: 'Waiting for the host to start again.',

  cards: {
    moss: 'Moss Bed', kennel: 'Bot Kennel', hatch: 'Snack Hatch', tea: 'Tea Airlock', locker: 'Supply Locker', quarry: 'Dust Quarry',
    party: 'Eclipse Party', beacon: 'Toll Beacon', dock: 'Barter Dock', works: 'Rover Works', foundry: 'Glass Foundry', drill: 'Ice Drill',
    diner: 'Zero-G Diner', glow: 'Glow Garden', soup: 'Soup Reactor',
    thruster: 'Twin Thrusters', neon: 'Neon Dome', echo: 'Echo Canyon', gravity: 'Gravity Dial',
  },
  kinds: { garden: 'garden', bot: 'bot', shop: 'shop', lounge: 'lounge', dig: 'dig', plant: 'plant', hub: 'hub' },
  does: {
    all: 'Earns {n} on anyone\u2019s roll.', own: 'Earns {n} on your roll.', per: 'On your roll, earns {n} for each {kind} you own.', guest: 'Takes {n} from anyone else who rolls it.',
    party: 'On your roll, every other player gives you 2.', beacon: 'On your roll, one player you choose gives you 5.', dock: 'On your roll, you may swap a building with another player. Hubs can\u2019t move.',
    thruster: 'You may roll two dice.', neon: 'Your shops and lounges earn 1 more each.', echo: 'Rolling doubles gives you another turn.', gravity: 'Once per turn, you may roll again.',
  },
  when: { all: 'any roll', own: 'own roll', guest: 'others\u2019 rolls', hub: 'own roll' },
  endGame: 'End game', endSure: 'End this game for everyone?', endText: 'Everyone goes back to the room, and this game is lost.', keepPlaying: 'Keep playing',
  notice_ended: '{name} ended the game', notice_back: '{name} brought everyone back to the room',
  leave: 'Leave', stay: 'Stay', leaveSure: 'Leave this game?', leaveText: 'You can come back from the home page for 10 minutes.', leaveLast: 'Nobody else is here, so you will need the room code to come back.',
  connecting: 'Connecting to the room\u2026', reconnecting: 'Connection lost. Reconnecting\u2026', stepServer: 'Reach the game server', stepJoin: 'Join the room',
  attempt: 'Attempt {n}', slow: 'This is taking longer than usual.', whyServer: 'Your browser can\u2019t reach the game server. Check your connection, or try another network.', whyRoom: 'The server answered, but the room didn\u2019t. Try reloading the page.',
  details: 'Connection details', connInfo: 'Connection info', connIntro: 'What this browser saw while connecting. If someone is stuck, send this and their report.',
  copyReport: 'Copy report', sendReport: 'Send to GitHub', reportCopied: 'Report copied', reportNote: 'No names or network addresses are included. Sending needs a GitHub account, and the report will be public.',
  err_missing: 'There is no open room with that code. Check it with your host.', err_playing: 'That room is in the middle of a game. Ask the host to return to the room, then join.', err_full: 'That room already has 4 players.',
  err_removed: 'The host removed you from the room.', err_bad: 'Could not join. Reload and try again.', err_picture: 'That file could not be read as a picture. Try a JPG or PNG.', err_code: 'Room codes have 5 letters or numbers.',
  rules: [
    ['Goal', 'Be the first to finish all four projects.'],
    ['Your turn', 'Tap the dice to roll. Every building with that number does its job. Then build one thing, or nothing.'],
    ['Colors', 'Green pays its owner on anyone\u2019s roll. Blue pays only on your own roll. Red takes credits from whoever rolled. Gray hubs work on your own roll, one of each per player.'],
    ['Order', 'Red goes first, starting with the player before the roller. Then green and blue, then hubs. If you run out of credits, you owe nothing.'],
    ['Earnings table', 'Shows what you would gain or lose on every roll, right now. Two numbers mean it depends on who rolls or who they pick. Faded numbers need Twin Thrusters.'],
    ['Icons', 'Small icons mark building types. A card showing 2\u00d7 and an icon pays 2 for each building you own with that icon.'],
    ['Building', 'Tap a yellow card to read it, then tap it again to build it.'],
  ],
};
export const t = (key, vars = {}) => {
  const s = STRINGS[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
