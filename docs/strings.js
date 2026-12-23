// All text lives here, one block per language. To add a language, copy the `en`
// block, translate the values, and list it in LANGUAGES and matchLanguage below.
export const STRINGS = {
  en: {
    // Newest first, one short line each. Group small changes and leave out what players would not notice.
    fullScreen: 'Full screen', exitFull: 'Exit full screen', swipeUp: 'Swipe up', swipeWhy: 'Hides the address bar', err_full: 'This browser did not allow full screen',
    changeLog: 'Change log', changes: [
      ['2026-12-23', 'Debug log with a separate entry for each game'],
      ['2026-12-23', 'Roomier phone table: hold a card or a player to read it'],
      ['2026-12-23', 'Address bar stays hidden on iPhones'],
      ['2026-12-23', 'Full screen button'],
      ['2026-12-22', 'Second edition with a changing market'],
      ['2026-12-22', 'Bots with five levels and custom traits'],
      ['2026-12-22', 'Win by credits instead of projects'],
      ['2026-12-22', 'Earnings tables for every player'],
      ['2026-12-22', 'Building details on hover or tap'],
      ['2026-12-22', 'Bigger dice and faster turns'],
      ['2026-12-22', 'Traditional Chinese'],
      ['2026-12-22', 'First version'],
    ],
    sep: ', ', title: 'Crater Co', tagline: 'Roll the dice. Grow your moon colony.', madeBy: 'Dice economy inspired by Machi Koro, designed by Masao Suganuma.\nmade by {maker} with {claude}',
    toLight: 'Switch to light mode', toDark: 'Switch to dark mode', language: 'Language',
    yourName: 'Your name', namePlaceholder: 'Name', nameRule: 'English letters and numbers, up to {n}', randomName: 'Random name', changePicture: 'Change picture', removePicture: 'Remove picture',
    createRoom: 'Create a room', roomCode: 'Room code', join: 'Join', joinRoom: 'Join room {code}', backTo: 'Back to room {code}',
    howTo: 'How to play', rulesShort: 'Rules', settings: 'Settings', save: 'Save', cancel: 'Cancel', close: 'Close', profile: 'Your profile', editProfile: 'Edit your profile',
    copyLink: 'Copy invite link', clickCopy: 'Click to copy link', copyCode: 'Copy room code', codeCopied: 'Room code copied', copied: 'Link copied', qrLabel: 'QR code that opens the invite link for room {code}',
    edition: 'Edition', edition1: 'First edition', edition2: 'Second edition', editionFrom: 'Plays like Machi Koro 2', editionBits: ['Changing market', 'Shared landmarks', 'Two dice anytime', 'Build 3 to win'], byMarks: '3 landmarks',
    winBy: 'How to win', byProjects: 'All 4 projects', byCredits: 'Credits', goalLabel: 'Credits needed to win', goalLess: 'Fewer', goalMore: 'More', goalHint: 'First to reach it', winCredits: 'First to hold {n} credits',
    goesFirst: 'Who goes first', random: 'Random', host: 'Host', offline: 'Offline', openSeat: 'Open seat', addBot: 'Add bot', bot: 'Bot', botLevel: 'Bot difficulty', levelOf: '{n} of 5', custom: 'Custom', advanced: 'Advanced',
    traits: {
      planning: ['Planning', 'Plans to win instead of grabbing quick pay'], odds: ['Rough math', 'Wrongly favors some buildings'], recent: ['Recent luck', 'Chases numbers that just came up'],
      slips: ['Slips', 'Picks a weaker option in close calls'], habit: ['Personality', 'Greedy, cautious or vengeful'], grudge: ['Grudges', 'Makes whoever took from it pay'],
    }, removePlayer: 'Remove {name}',
    start: 'Start game', needPlayers: 'Invite a friend or add a bot to start.', waitHost: 'Waiting for {name} to start the game.',
    debug: 'Debug mode', debugWhat: 'What debug mode does', debugOn: 'Debug', getLog: 'Debug log',
    debugInfo: 'Records moves, connections, errors and each player\u2019s browser, without names. Nothing is sent until the host saves the log to GitHub, where it is public.',
    logIntro: 'Each game has its own entry. They will be public once saved.', logAll: 'All', logLatest: 'Latest: {name}', logSave: 'Save to GitHub', logDownload: 'Download', logUpload: 'Open GitHub upload',
    logLong: 'This log is too long to hand over directly. Download it, then drop the file on the GitHub upload page.',

    yourTurn: 'Your turn', turnOf: '{name}\u2019s turn', extra: 'Doubles! One more turn',
    tapRoll: 'Tap the dice to roll', tapRoll2: 'Roll one die or two', rolling: 'Rolling\u2026', rolled: 'Rolled {n}',
    rollOne: 'Roll one die', rollTwo: 'Roll two dice', rollAgain: 'Roll again', keep: 'Keep {n}', choice: 'Tap the dice to roll again', theyChoose: 'Deciding whether to roll again',
    build: 'Build one thing', theyBuild: 'Choosing what to build', done: 'Pass', broke: 'Nothing affordable to build', confirm: 'Build', tapAgain: 'Tap again to build.',
    beaconPick: 'Tap the player who pays', theyBeacon: 'Choosing who pays', dockPick: 'Tap one of yours and one of theirs', theyDock: 'Choosing a swap', swap: 'Swap', noSwap: 'No swap',
    gotBank: '{name} earns {n}', gotFrom: '{to} takes {n} from {from}', gotNothing: '{from} has nothing left for {to}', gotParty: '{name} collects {n}', swapped: '{a} swapped {give} for {get}', built: '{name} built {card}',
    oneMore: '{card}: one more turn', opening: 'Opening round {n} of 3', giveTap: 'Doubles! Give {name} a building', theyGive: 'Choosing a building to give {name}', giveIt: 'Give', gave: '{a} gave {card} to {b}', gotAid: '{name} had nothing and gets {n}', shared: 'Everyone now has the same',
    waiting: 'Waiting for {names} to rejoin', waitTitle: 'Waiting for players to rejoin', waitText: 'Play resumes when everyone is back.',
    works: 'Works on', type: 'Type', cost: 'Cost', leftNow: 'Left', owned: 'Owned', earnsNow: 'Each earns now', state: 'Status', unfinished: 'not built', builtBy: 'Built by', costs: 'Cost of 1st, 2nd, 3rd', markAll: 'Everyone', markNow: 'Once', markOwn: 'Yours', credits: '{n} credits', left: '{n} left', town: 'Buildings of {name}', projects: 'Projects of {name}', finished: 'built',
    statsTitle: 'What each roll earns you', statsRoll: 'Roll', statsYou: 'You roll', statsOwn: 'Own roll', statsOthers: 'Others roll',
    youWin: 'You win', wins: '{name} wins', winText: 'All four projects are finished', winMarks: 'First to build 3 landmarks', winRocket: 'The Moonshot has launched', again: 'Play again', backToRoom: 'Back to room', seeBoard: 'See the table', result: 'Result', waitAgain: 'Waiting for the host to start again.',

    cards: {
      moss: 'Moss Bed', kennel: 'Bot Kennel', hatch: 'Snack Hatch', tea: 'Tea Airlock', locker: 'Supply Locker', quarry: 'Dust Quarry',
      party: 'Eclipse Party', beacon: 'Toll Beacon', dock: 'Barter Dock', works: 'Rover Works', foundry: 'Glass Foundry', drill: 'Ice Drill',
      diner: 'Zero-G Diner', glow: 'Glow Garden', soup: 'Soup Reactor',
      thruster: 'Twin Thrusters', neon: 'Neon Dome', echo: 'Echo Canyon', gravity: 'Gravity Dial',
      noodle: 'Noodle Pod', vine: 'Star Vines', bloom: 'Bloom Dome', florist: 'Petal Kiosk', algae: 'Algae Pond', grill: 'Crater Grill', vault: 'Tariff Vault', juice: 'Juice Works', pantry: 'Meal Depot',
      bank: 'Low-G Bank', market: 'Green Fair', mall: 'Dome Mall', smelter: 'Ore Smelter', brewery: 'Fizz Tanks', scope: 'Deep Scope', lab: 'Twelve Lab', movers: 'Drift Movers', port: 'Idle Port', canyon: 'Echo Canyon',
      shelter: 'Crew Shelter', shrine: 'Twin Shrine', bistro: 'Comet Bistro', press: 'Orbit Press', studio: 'Dish Studio', relic: 'Relic Hall', archive: 'Moon Archive', commons: 'Crater Commons', relay: 'Relay Mast', rocket: 'Moonshot',
    },
    kinds: { garden: 'garden', bot: 'bot', shop: 'shop', lounge: 'lounge', dig: 'dig', fruit: 'fruit', flower: 'flower', plant: 'plant', hub: 'hub', mark: 'landmark' },
    does: {
      all: 'Earns {n} on anyone\u2019s roll.', own: 'Earns {n} on your roll.', per: 'On your roll, earns {n} for each {kind} you own.', guest: 'Takes {n} from anyone else who rolls it.',
      party: 'On your roll, every other player gives you 2.', beacon: 'On your roll, one player you choose gives you 5.', dock: 'On your roll, you may swap a building with another player. Hubs can\u2019t move.',
      thruster: 'You may roll two dice.', neon: 'Your shops and lounges earn 1 more each.', echo: 'Rolling doubles gives you another turn.', gravity: 'Once per turn, you may roll again.',
      party2: 'On your roll, every other player gives you 3.', dock2: 'On your roll, you may swap any building with another player.', vault: 'On your roll, take half from every other player who has more than 10.',
      bank: 'Your landmarks cost 2 less. Only for the last player without a landmark.', market: 'Everyone\u2019s gardens earn 1 more.', mall: 'Everyone\u2019s shops earn 1 more.', smelter: 'Everyone\u2019s digs earn 1 more.', brewery: 'Everyone\u2019s lounges take 1 more.',
      scope: 'The Moonshot costs everyone 5 less.', lab: 'Anyone who rolls 12 earns 8.', movers: 'Anyone who rolls doubles gives a building to the player before them.', port: 'Anyone who builds nothing on their turn earns 5.', canyon: 'Anyone who rolls doubles gets another turn.',
      shelter: 'Anyone who rolls two dice and gets nothing earns 3.', shrine: 'Anyone who rolls doubles takes 2 from every other player.', bistro: 'When built, take 2 from every other player.', press: 'When built, take 1 from every other player for each shop they own.',
      studio: 'When built, take 1 from every other player for each lounge they own.', relic: 'When built, take half from every other player who has more than 10.', archive: 'When built, take 3 from every other player for each landmark they own.',
      commons: 'When built, all credits are shared out equally.', relay: 'When built, you get another turn.', rocket: 'When built, you win.',
    },
    when: { all: 'any roll', own: 'own roll', guest: 'others\u2019 rolls', hub: 'own roll' },
    endGame: 'End game', endSure: 'End this game for everyone?', endText: 'Everyone goes back to the room, and this game is lost.', keepPlaying: 'Keep playing',
    notice_ended: '{name} ended the game', notice_back: '{name} brought everyone back to the room',
    allGames: 'All games', leave: 'Leave', stay: 'Stay', leaveSure: 'Leave this room?', leaveText: 'You can come back from the home page for 10 minutes.', leaveLast: 'Nobody else is here, so you will need the room code to come back.',
    connecting: 'Connecting to the room\u2026', reconnecting: 'Connection lost. Reconnecting\u2026', stepServer: 'Reach the game server', stepJoin: 'Join the room',
    attempt: 'Attempt {n}', slow: 'This is taking longer than usual.', whyServer: 'Your browser can\u2019t reach the game server. Check your connection, or try another network.', whyRoom: 'The server answered, but the room didn\u2019t. Try reloading the page.',
    details: 'Connection details', connInfo: 'Connection info', connIntro: 'What this browser saw while connecting. If someone is stuck, send this and their report.',
    copyReport: 'Copy report', sendReport: 'Send to GitHub', reportCopied: 'Report copied', reportNote: 'No names or network addresses are included. Sending needs a GitHub account, and the report will be public.',
    err_missing: 'There is no open room with that code. Check it with your host.', err_playing: 'That room is in the middle of a game. Ask the host to return to the room, then join.', err_full: 'That room already has 4 players.',
    err_removed: 'The host removed you from the room.', err_bad: 'Could not join. Reload and try again.', err_picture: 'That file could not be read as a picture. Try a JPG or PNG.', err_code: 'Room codes have 5 letters or numbers.',
    rules: [
      ['Goal', 'Be the first to finish all four projects. If the host chose credits instead, be the first to hold that many at once. Projects still give their bonuses.'],
      ['Your turn', 'Tap the dice to roll. Every building with that number does its job. Then build one thing, or pass.'],
      ['Colors', 'Green pays its owner on anyone\u2019s roll. Blue pays only on your own roll. Red takes credits from whoever rolled. Gray hubs work on your own roll, one of each per player.'],
      ['Order', 'Red goes first, starting with the player before the roller. Then green and blue, then hubs. If you run out of credits, you owe nothing.'],
      ['Earnings table', 'Shows what you would gain or lose on every roll, right now. Two numbers mean it depends on who rolls or who they pick. Faded numbers need Twin Thrusters. On phones, hold a player\u2019s picture or name to see theirs.'],
      ['Icons', 'Small icons mark building types. A card showing 2\u00d7 and an icon pays 2 for each building you own with that icon.'],
      ['Building', 'Tap a yellow card, then tap it again to build it. To read a card, point at it, or hold it on a touch screen.'],
    ],
    rules2: [
      ['Goal', 'Be the first to build three landmarks, or build the Moonshot. If the host chose credits instead, be the first to hold that many at once.'],
      ['Opening', 'Everyone starts with 5 credits and builds up to three times before the first roll.'],
      ['Your turn', 'Roll one die or two. Every building with that number does its job. Then build one thing, or pass. If you have nothing left, you get 1 credit first.'],
      ['Market', 'Five kinds of low numbers, five of high numbers and five landmarks are on offer. When one sells out, a new one takes its place on the next turn.'],
      ['Landmarks', 'There is one of each, and your second and third cost more. \u201cEveryone\u201d works for all players from then on. \u201cOnce\u201d happens right when you build it.'],
      ['Colors', 'Green pays its owner on anyone\u2019s roll. Blue pays only on your own roll. Red takes credits from whoever rolled. Gray hubs work on your own roll, and you can own several.'],
      ['Order', 'Red goes first, starting with the player before the roller. Then green and blue, then hubs, then landmarks. If you run out of credits, you owe nothing.'],
      ['Earnings table', 'Shows what you would gain or lose on every roll, right now. Two numbers mean it depends on who rolls. Doubles are counted only for 12. On phones, hold a player\u2019s picture or name to see theirs.'],
      ['Building', 'Tap a yellow card, then tap it again to build it. To read a card, point at it, or hold it on a touch screen.'],
    ],
  },
  'zh-Hant': {
    fullScreen: '全螢幕', exitFull: '離開全螢幕', swipeUp: '向上滑', swipeWhy: '隱藏網址列', err_full: '這個瀏覽器不允許全螢幕',
    changeLog: '更新紀錄', changes: [
      ['2026-12-23', '除錯紀錄：每場遊戲各自一份'],
      ['2026-12-23', '手機牌桌更寬敞：按住卡片或玩家就能查看'],
      ['2026-12-23', 'iPhone 上會隱藏網址列'],
      ['2026-12-23', '全螢幕按鈕'],
      ['2026-12-22', '第二版：不斷變動的市場'],
      ['2026-12-22', '電腦玩家：五級難度，可逐項調整'],
      ['2026-12-22', '可改以月幣決勝'],
      ['2026-12-22', '每位玩家都有收入表'],
      ['2026-12-22', '滑過或點一下就能看建築說明'],
      ['2026-12-22', '骰子更大，節奏更快'],
      ['2026-12-22', '加入繁體中文'],
      ['2026-12-22', '第一個版本'],
    ],
    sep: '、', title: 'Crater Co', tagline: '擲骰子，打造你的月球殖民地。', madeBy: '骰子經濟玩法的靈感來自菅沼正夫設計的《Machi Koro》。\n由 {maker} 與 {claude} 共同製作',
    toLight: '切換為淺色模式', toDark: '切換為深色模式', language: '語言',
    yourName: '你的名字', namePlaceholder: '名字', nameRule: '只能用英文字母和數字，最多 {n} 個字', randomName: '隨機名字', changePicture: '更換頭像', removePicture: '移除頭像',
    createRoom: '建立房間', roomCode: '房間代碼', join: '加入', joinRoom: '加入房間 {code}', backTo: '回到房間 {code}',
    howTo: '玩法說明', rulesShort: '規則', settings: '設定', save: '儲存', cancel: '取消', close: '關閉', profile: '個人資料', editProfile: '編輯個人資料',
    copyLink: '複製邀請連結', clickCopy: '點一下複製連結', copyCode: '複製房間代碼', codeCopied: '已複製房間代碼', copied: '已複製連結', qrLabel: '房間 {code} 的邀請連結 QR 碼',
    edition: '版本', edition1: '第一版', edition2: '第二版', editionFrom: '玩法同《Machi Koro 2》', editionBits: ['市場不斷變動', '地標共用', '一開始就能擲兩顆', '蓋 3 座獲勝'], byMarks: '3 座地標',
    winBy: '獲勝條件', byProjects: '完成 4 項計畫', byCredits: '累積月幣', goalLabel: '獲勝所需的月幣', goalLess: '減少', goalMore: '增加', goalHint: '最先持有這個數量', winCredits: '最先持有 {n} 月幣',
    goesFirst: '誰先開始', random: '隨機', host: '房主', offline: '離線', openSeat: '空位', addBot: '加入電腦', bot: '電腦玩家', botLevel: '電腦難度', levelOf: '{n} / 5', custom: '自訂', advanced: '進階設定',
    traits: {
      planning: ['規劃', '為獲勝布局，不貪圖眼前收入'], odds: ['估算誤差', '高估某些建築的價值'], recent: ['追逐手氣', '偏愛剛擲出過的點數'],
      slips: ['失誤', '選擇接近時會挑到較差的'], habit: ['個性', '貪心、謹慎或記仇'], grudge: ['記仇', '找拿過它錢的人付帳'],
    }, removePlayer: '移除 {name}',
    start: '開始遊戲', needPlayers: '邀請一位朋友或加入電腦玩家才能開始。', waitHost: '等待 {name} 開始遊戲。',
    debug: '除錯模式', debugWhat: '除錯模式的用途', debugOn: '除錯中', getLog: '除錯紀錄',
    debugInfo: '記錄遊戲動作、連線、錯誤和每位玩家的瀏覽器資訊，不含名字。房主把紀錄存到 GitHub 之前，不會送出任何內容；存上去之後任何人都看得到。',
    logIntro: '每場遊戲各有一份紀錄。儲存後會公開。', logAll: '全選', logLatest: '最新：{name}', logSave: '存到 GitHub', logDownload: '下載', logUpload: '開啟 GitHub 上傳頁',
    logLong: '這份紀錄太長，無法直接帶過去。請先下載，再把檔案拖到 GitHub 上傳頁。',

    yourTurn: '輪到你了', turnOf: '輪到 {name}', extra: '兩顆同點！再來一回合',
    tapRoll: '點骰子來擲', tapRoll2: '選擇擲一顆或兩顆', rolling: '擲骰中…', rolled: '擲出 {n}',
    rollOne: '擲一顆骰子', rollTwo: '擲兩顆骰子', rollAgain: '重擲', keep: '保留 {n}', choice: '點骰子可以重擲', theyChoose: '正在決定要不要重擲',
    build: '選一項來蓋', theyBuild: '正在選擇要蓋什麼', done: '跳過', broke: '沒有蓋得起的項目', confirm: '建造', tapAgain: '再點一次就建造。',
    beaconPick: '點選要付錢的玩家', theyBeacon: '正在選擇誰要付錢', dockPick: '點選自己和對方各一棟', theyDock: '正在選擇要交換的建築', swap: '交換', noSwap: '不交換',
    gotBank: '{name} 賺到 {n}', gotFrom: '{to} 向 {from} 收取 {n}', gotNothing: '{from} 沒錢可以付給 {to}', gotParty: '{name} 收到 {n}', swapped: '{a} 用{give}換到{get}', built: '{name} 蓋了{card}',
    oneMore: '{card}：再來一回合', opening: '開局建造 第 {n} / 3 輪', giveTap: '兩顆同點！送一棟給 {name}', theyGive: '正在選擇要送給 {name} 的建築', giveIt: '送出', gave: '{a} 把{card}送給 {b}', gotAid: '{name} 沒有錢，領取 {n}', shared: '所有人的錢變得一樣多',
    waiting: '等待 {names} 重新加入', waitTitle: '等待玩家重新加入', waitText: '所有人回來後會自動繼續。',
    works: '生效時機', type: '類型', cost: '費用', leftNow: '剩餘', owned: '擁有', earnsNow: '目前每棟收入', state: '狀態', unfinished: '未完成', builtBy: '擁有者', costs: '第 1、2、3 座費用', markAll: '所有人', markNow: '一次', markOwn: '自己', credits: '{n} 月幣', left: '剩 {n} 張', town: '{name} 的建築', projects: '{name} 的計畫', finished: '已完成',
    statsTitle: '每個點數會帶來的收入', statsRoll: '點數', statsYou: '你擲出', statsOwn: '自己擲出', statsOthers: '別人擲出',
    youWin: '你贏了', wins: '{name} 獲勝', winText: '四項計畫全部完成', winMarks: '最先蓋好 3 座地標', winRocket: '登月火箭發射成功', again: '再玩一局', backToRoom: '回到房間', seeBoard: '查看桌面', result: '結果', waitAgain: '等待房主開始下一局。',

    cards: {
      moss: '苔蘚床', kennel: '機器狗屋', hatch: '點心窗口', tea: '氣閘茶館', locker: '補給櫃', quarry: '月塵採集場',
      party: '月蝕派對', beacon: '收費信標', dock: '交換碼頭', works: '月球車工坊', foundry: '玻璃熔爐', drill: '冰層鑽機',
      diner: '無重力餐廳', glow: '螢光花園', soup: '濃湯反應爐',
      thruster: '雙推進器', neon: '霓虹穹頂', echo: '回音峽谷', gravity: '重力旋鈕',
      noodle: '太空麵艙', vine: '星光藤蔓', bloom: '花卉穹頂', florist: '花瓣小舖', algae: '藻類池', grill: '隕石坑烤肉', vault: '關稅金庫', juice: '果汁工坊', pantry: '餐食倉庫',
      bank: '低重力銀行', market: '綠色市集', mall: '穹頂商場', smelter: '礦石熔爐', brewery: '氣泡飲料槽', scope: '深空望遠鏡', lab: '十二號實驗室', movers: '漂流搬運', port: '閒置太空港', canyon: '回音峽谷',
      shelter: '組員庇護所', shrine: '雙子神社', bistro: '彗星餐館', press: '軌道報社', studio: '碟盤電視台', relic: '遺物館', archive: '月球檔案館', commons: '隕石坑公社', relay: '中繼天線', rocket: '登月火箭',
    },
    kinds: { garden: '園地', bot: '機器人', shop: '商店', lounge: '休憩所', dig: '採掘', fruit: '水果', flower: '花卉', plant: '工廠', hub: '樞紐', mark: '地標' },
    does: {
      all: '任何人擲出時，獲得 {n}。', own: '你擲出時，獲得 {n}。', per: '你擲出時，每擁有一棟{kind}建築獲得 {n}。', guest: '別人擲出時，向對方收取 {n}。',
      party: '你擲出時，其他玩家各給你 2。', beacon: '你擲出時，選一位玩家給你 5。', dock: '你擲出時，可以和一位玩家交換一棟建築。樞紐不能交換。',
      thruster: '可以選擇擲兩顆骰子。', neon: '你的商店和休憩所每棟多賺 1。', echo: '擲出兩顆同點時，再進行一回合。', gravity: '每回合可以重擲一次。',
      party2: '你擲出時，其他玩家各給你 3。', dock2: '你擲出時，可以和一位玩家交換任何一棟建築。', vault: '你擲出時，向每位超過 10 月幣的玩家拿走一半。',
      bank: '你蓋地標的費用少 2。只有最後一位還沒有地標的玩家能蓋。', market: '所有人的園地每棟多賺 1。', mall: '所有人的商店每棟多賺 1。', smelter: '所有人的採掘每棟多賺 1。', brewery: '所有人的休憩所每棟多收 1。',
      scope: '所有人蓋登月火箭的費用少 5。', lab: '任何人擲出 12 時，獲得 8。', movers: '任何人擲出兩顆同點時，要送一棟建築給上一位玩家。', port: '任何人在自己的回合什麼都不蓋時，獲得 5。', canyon: '任何人擲出兩顆同點時，再進行一回合。',
      shelter: '任何人擲兩顆骰子卻沒有收入時，獲得 3。', shrine: '任何人擲出兩顆同點時，向其他玩家各收 2。', bistro: '蓋好時，向其他玩家各收 2。', press: '蓋好時，其他玩家每有一棟商店就付你 1。',
      studio: '蓋好時，其他玩家每有一棟休憩所就付你 1。', relic: '蓋好時，向每位超過 10 月幣的玩家拿走一半。', archive: '蓋好時，其他玩家每有一座地標就付你 3。',
      commons: '蓋好時，所有月幣平均分給大家。', relay: '蓋好時，你再進行一回合。', rocket: '蓋好就獲勝。',
    },
    when: { all: '任何人擲骰', own: '自己擲骰', guest: '別人擲骰', hub: '自己擲骰' },
    endGame: '結束遊戲', endSure: '要結束所有人的這一局嗎？', endText: '所有人會回到房間，這一局無法復原。', keepPlaying: '繼續玩',
    notice_ended: '{name} 結束了遊戲', notice_back: '{name} 帶大家回到房間',
    allGames: '所有遊戲', leave: '離開', stay: '留下', leaveSure: '要離開這個房間嗎？', leaveText: '10 分鐘內可以從首頁回來。', leaveLast: '這裡沒有其他人了，之後要輸入房間代碼才能回來。',
    connecting: '正在連線到房間…', reconnecting: '連線中斷，正在重新連線…', stepServer: '連上遊戲伺服器', stepJoin: '加入房間',
    attempt: '第 {n} 次嘗試', slow: '連線時間比平常久。', whyServer: '瀏覽器連不上遊戲伺服器。請檢查網路，或換個網路試試。', whyRoom: '伺服器有回應，但房間沒有。請重新整理頁面。',
    details: '連線細節', connInfo: '連線資訊', connIntro: '這個瀏覽器連線時看到的狀況。如果有人卡住，請把這份和對方的報告一起送出。',
    copyReport: '複製報告', sendReport: '送到 GitHub', reportCopied: '已複製報告', reportNote: '不包含名字或網路位址。送出需要 GitHub 帳號，而且報告會公開。',
    err_missing: '找不到這個代碼的房間，請向房主確認。', err_playing: '這個房間正在遊戲中。請房主先回到房間，你再加入。', err_full: '這個房間已經有 4 位玩家。',
    err_removed: '房主把你移出了房間。', err_bad: '無法加入，請重新整理再試一次。', err_picture: '無法讀取這個圖片檔，請改用 JPG 或 PNG。', err_code: '房間代碼是 5 個英文字母或數字。',
    rules: [
      ['目標', '最先完成四項計畫的玩家獲勝。如果房主改用月幣決勝，最先同時持有指定數量的玩家獲勝，計畫的加成照樣有效。'],
      ['輪到你時', '點骰子來擲，所有符合點數的建築都會生效。接著蓋一項，或是跳過。'],
      ['顏色', '綠色：任何人擲出，擁有者都有收入。藍色：只有自己擲出才有收入。紅色：向擲骰的人收錢。灰色樞紐：自己擲出才生效，每種只能有一棟。'],
      ['順序', '先結算紅色，從擲骰者的上一位玩家開始；再來是綠色和藍色，最後是樞紐。錢不夠付時，付到沒有為止，不會欠債。'],
      ['收入表', '顯示現在擲出每個點數時，你會賺多少或付多少。出現兩個數字，表示結果取決於誰擲骰，或對方選擇誰。變淡的數字要有雙推進器才擲得到。在手機上，按住玩家的頭像或名字就能看他們的表。'],
      ['圖示', '小圖示代表建築類型。卡片上寫著 2× 加圖示，表示你每擁有一棟該圖示的建築，就獲得 2。'],
      ['建造', '點一下黃框的卡片，再點一次就建造。想看卡片說明，用滑鼠指著它，或在觸控螢幕上按住它。'],
    ],
    rules2: [
      ['目標', '最先蓋好三座地標，或蓋好登月火箭的玩家獲勝。如果房主改用月幣決勝，最先同時持有指定數量的玩家獲勝。'],
      ['開局', '每人有 5 月幣，第一次擲骰前可以先蓋最多三次。'],
      ['輪到你時', '選擇擲一顆或兩顆骰子，所有符合點數的建築都會生效。接著蓋一項，或是跳過。如果身上沒有錢，會先領 1 月幣。'],
      ['市場', '同時供應五種小點數建築、五種大點數建築和五座地標。賣完的會在下一回合換上新的。'],
      ['地標', '每座只有一張，第二座和第三座比較貴。「所有人」：蓋好後對每位玩家都有效。「一次」：蓋好的當下生效。'],
      ['顏色', '綠色：任何人擲出，擁有者都有收入。藍色：只有自己擲出才有收入。紅色：向擲骰的人收錢。灰色樞紐：自己擲出才生效，可以擁有多棟。'],
      ['順序', '先結算紅色，從擲骰者的上一位玩家開始；再來是綠色和藍色，接著是樞紐，最後是地標。錢不夠付時，付到沒有為止，不會欠債。'],
      ['收入表', '顯示現在擲出每個點數時，你會賺多少或付多少。出現兩個數字，表示結果取決於誰擲骰。只有 12 會算入兩顆同點的效果。在手機上，按住玩家的頭像或名字就能看他們的表。'],
      ['建造', '點一下黃框的卡片，再點一次就建造。想看卡片說明，用滑鼠指著它，或在觸控螢幕上按住它。'],
    ],
  },
};
export const LANGUAGES = { en: 'English', 'zh-Hant': '繁體中文' };
const KEY = 'crater-co:lang';
// Which of our languages suits a browser language such as zh-TW.
export const matchLanguage = tag => (/^zh\b/i.test(tag) ? 'zh-Hant' : /^en\b/i.test(tag) ? 'en' : null);
let current = 'en';
export const language = () => current;
export function setLanguage(tag, keep = true) {
  if (!Object.hasOwn(STRINGS, tag)) return;
  current = tag;
  if (globalThis.document) document.documentElement.lang = tag;
  if (keep) try { localStorage.setItem(KEY, tag); } catch {}
}
let saved;
try { saved = globalThis.localStorage?.getItem(KEY); } catch {}
// The player's own choice first, then the device's languages in order.
setLanguage(Object.hasOwn(STRINGS, saved ?? '') ? saved : (globalThis.navigator?.languages ?? []).map(matchLanguage).find(Boolean) ?? 'en', false);

export const t = (key, vars = {}) => {
  const s = STRINGS[current][key] ?? STRINGS.en[key] ?? key;
  return typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
