// What's new, newest first, as short titles in every language. Only changes a player
// would notice: small ones are merged or left out. build is the one a change came with.
// Write 'new' for a new entry: `npm run stamp` fills in the build. It is empty for
// changes older than the build number itself.
export const CHANGES = [
  {
    date: '2026-12-23',
    items: [
      { build: '3aae994', en: 'Home page dice and cards to play with', 'zh-Hant': '首頁的骰子和卡片可以玩了' },
      { build: '63163a7', en: 'Dice fly in from the player who throws them', 'zh-Hant': '骰子會從擲骰的玩家那裡飛出來' },
      { build: '30631bc', en: 'Debug log with a separate entry for each game', 'zh-Hant': '除錯紀錄：每場遊戲各自一份' },
      { build: '866659a', en: 'Roomier phone table: hold a card or a player to read it', 'zh-Hant': '手機牌桌更寬敞：按住卡片或玩家就能查看' },
      { build: '033d18a', en: 'Address bar stays hidden on iPhones', 'zh-Hant': 'iPhone 上會隱藏網址列' },
      { build: 'ab51be1', en: 'Full screen button', 'zh-Hant': '全螢幕按鈕' },
    ],
  },
  {
    date: '2026-12-22',
    items: [
      { build: '06b0a85', en: 'Second edition with a changing market', 'zh-Hant': '第二版：不斷變動的市場' },
      { build: '48f572a', en: 'Bots with five levels and custom traits', 'zh-Hant': '電腦玩家：五級難度，可逐項調整' },
      { build: 'afed3ba', en: 'Earnings tables for every player', 'zh-Hant': '每位玩家都有收入表' },
      { build: '42b3314', en: 'Win by credits instead of projects', 'zh-Hant': '可改以月幣決勝' },
      { build: 'dbc2307', en: 'Traditional Chinese', 'zh-Hant': '加入繁體中文' },
      { build: '0e692ac', en: 'Bigger dice and faster turns', 'zh-Hant': '骰子更大，節奏更快' },
      { build: 'ace94c5', en: 'Building details on hover or tap', 'zh-Hant': '滑過或點一下就能看建築說明' },
      { build: '590e7aa', en: 'First version', 'zh-Hant': '第一個版本' },
    ],
  },
];
