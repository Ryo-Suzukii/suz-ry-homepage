// サイトに載せる内容はすべてここ。事実として確認できたことだけを、ぼかして書く。
// 文章は { ja, en } で持ち、i18n.js の pick() でいまの言語のほうを出す。

export const stack = ["Vue.js", "Python", "FastAPI", "AWS", "Amazon Bedrock", "MCP"]

export const works = [
  {
    name: "Aria",
    body: {
      ja: "自分専用のAIアシスタント。話したことを覚えていて、時間になるとリマインドしてくれます。映画に出てくるような相棒がほしくて、つくりはじめました。",
      en: "My own AI assistant. It remembers what we talked about and reminds me when the time comes. I started it because I wanted a companion like the ones in movies.",
    },
    made: ["Python", "Vue.js", "AWS"],
  },
  {
    name: "PadControl",
    body: {
      ja: "ゲームパッドをMacのショートカットキーに変えるアプリ。リアルタイムの文字起こしと翻訳もできます。自分のモヤモヤを解決するためだけのアプリです。",
      en: "An app that turns a gamepad into Mac keyboard shortcuts. It can also transcribe and translate in real time. I made it only to fix my own small frustrations.",
    },
    made: ["Swift"],
  },
  {
    name: { ja: "SF6 入力ロガー", en: "SF6 Input Logger" },
    body: {
      ja: "ストリートファイター6のコントローラー入力を、60fpsでCSVに記録するWindows用ツール。",
      en: "A Windows tool that records Street Fighter 6 controller inputs to CSV at 60 fps.",
    },
    made: ["Python"],
  },
  {
    name: { ja: "競馬予測", en: "Horse race prediction" },
    body: {
      ja: "機械学習で着順を予測する実験。数年おきに思い出しては挑戦しています。",
      en: "An experiment in predicting finishing order with machine learning. I come back to it every few years.",
    },
    made: ["Python", "LightGBM"],
  },
]

export const games = [
  { name: "League of Legends" },
  { name: "Street Fighter 6", note: { ja: "ラシードとイングリッド", en: "Rashid and Ingrid" } },
  { name: "Factorio" },
  { name: "Astroneer" },
  { name: "Core Keeper" },
  { name: "CloverPit" },
  { name: "Kingdom Hearts", note: { ja: "シリーズ", en: "series" } },
]

export const tools = [
  { kind: { ja: "マシン", en: "Machine" }, items: { ja: "MacBook Pro(M5・24GB)", en: "MacBook Pro (M5, 24GB)" } },
  { kind: { ja: "手元", en: "Desk" }, items: { ja: "HHKB、27インチの4Kモニター", en: "HHKB, 27-inch 4K monitor" } },
  { kind: { ja: "エディタ", en: "Editors" }, items: { ja: "VS Code、Zed、Claude Code", en: "VS Code, Zed, Claude Code" } },
  {
    kind: { ja: "そのほか", en: "Others" },
    items: { ja: "Arc、Raycast、Obsidian、BetterTouchTool", en: "Arc, Raycast, Obsidian, BetterTouchTool" },
  },
]

// /links(QR コードを読み取った人が開くページ)に並べる SNS
export const socials = [
  { name: "LinkedIn", icon: "linkedin", id: "ryo-suzukii", url: "https://www.linkedin.com/in/ryo-suzukii" },
  { name: "X", icon: "x", id: "@Hayaa_6211", url: "https://x.com/Hayaa_6211" },
]

export const links = [
  { name: "GitHub", id: "Ryo-Suzukii", url: "https://github.com/Ryo-Suzukii" },
  { name: "X", id: "@Hayaa_6211", url: "https://x.com/Hayaa_6211" },
]
