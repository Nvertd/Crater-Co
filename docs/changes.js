// What's new, newest first, as short titles in every language. Only changes a player
// would notice: small ones are merged or left out. build is the one a change came with.
// Write 'new' for a new entry: `npm run stamp` fills in the build. It is empty for
// changes older than the build number itself.
export const CHANGES = [
  {
    date: '2026-12-27',
    items: [
      { build: 'bd4d18c', en: 'Japanese', 'zh-Hant': '加入日文', ja: '日本語に対応' },
    ],
  },
  {
    date: '2026-12-23',
    items: [
      { build: '3aae994', en: 'Home page dice and cards to play with', 'zh-Hant': '首頁的骰子和卡片可以玩了', ja: 'ホーム画面のサイコロとカードで遊べる' },
      { build: '63163a7', en: 'Dice fly in from the player who throws them', 'zh-Hant': '骰子會從擲骰的玩家那裡飛出來', ja: '振った人からサイコロが飛んでくる' },
      { build: '30631bc', en: 'Debug log with a separate entry for each game', 'zh-Hant': '除錯紀錄：每場遊戲各自一份', ja: 'ゲームごとに分かれたデバッグログ' },
      { build: '866659a', en: 'Roomier phone table: hold a card or a player to read it', 'zh-Hant': '手機牌桌更寬敞：按住卡片或玩家就能查看', ja: 'スマホのテーブルが広々：長押しで詳細を表示' },
      { build: '033d18a', en: 'Address bar stays hidden on iPhones', 'zh-Hant': 'iPhone 上會隱藏網址列', ja: 'iPhoneでアドレスバーを隠したまま遊べる' },
      { build: 'ab51be1', en: 'Full screen button', 'zh-Hant': '全螢幕按鈕', ja: '全画面ボタン' },
    ],
  },
  {
    date: '2026-12-22',
    items: [
      { build: '06b0a85', en: 'Second edition with a changing market', 'zh-Hant': '第二版：不斷變動的市場', ja: '市場が変わり続ける第2版' },
      { build: '48f572a', en: 'Bots with five levels and custom traits', 'zh-Hant': '電腦玩家：五級難度，可逐項調整', ja: '強さ5段階で細かく調整できるボット' },
      { build: 'afed3ba', en: 'Earnings tables for every player', 'zh-Hant': '每位玩家都有收入表', ja: '全員分の収入表' },
      { build: '42b3314', en: 'Win by credits instead of projects', 'zh-Hant': '可改以月幣決勝', ja: '計画の代わりにクレジットで勝負' },
      { build: 'dbc2307', en: 'Traditional Chinese', 'zh-Hant': '加入繁體中文', ja: '繁体字中国語に対応' },
      { build: '0e692ac', en: 'Bigger dice and faster turns', 'zh-Hant': '骰子更大，節奏更快', ja: '大きなサイコロと速いテンポ' },
      { build: 'ace94c5', en: 'Building details on hover or tap', 'zh-Hant': '滑過或點一下就能看建築說明', ja: 'カーソルを重ねるかタップで建物の詳細を表示' },
      { build: '590e7aa', en: 'First version', 'zh-Hant': '第一個版本', ja: '最初のバージョン' },
    ],
  },
];
