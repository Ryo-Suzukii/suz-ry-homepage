import { createI18n } from "vue-i18n"

import en from "./locales/en.js"
import ja from "./locales/ja.js"

// ブラウザの言語の優先順で、先に出てきたほうの日本語か英語にする。どちらもなければ英語
function detect() {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language ?? ""]
  for (const lang of langs) {
    const lower = lang.toLowerCase()
    if (lower.startsWith("ja")) return "ja"
    if (lower.startsWith("en")) return "en"
  }
  return "en"
}

export const locale = detect()

export const i18n = createI18n({
  legacy: false,
  locale,
  fallbackLocale: "ja",
  messages: { ja, en },
})

export const t = i18n.global.t

// 日付や数字の書式に使う
export const intlLocale = locale === "ja" ? "ja-JP" : "en-US"

// { ja, en } で持つ値から、いまの言語のほうを返す
export function pick(value) {
  return value && typeof value === "object" && "ja" in value ? (value[locale] ?? value.ja) : value
}

document.documentElement.lang = locale
