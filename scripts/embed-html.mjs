// vite build のあとに、ビルドした index.html を server/og.mjs から読めるモジュールにする。
// アダプターは import をたどってサーバーに同梱するファイルを決めるので、fs で読むより確実に入る。
import { readFileSync, writeFileSync } from "node:fs"

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8")
if (!html.includes("<!-- og:start") || !html.includes("<!-- og:end -->")) {
  throw new Error("dist/index.html に og:start と og:end の印がありません")
}

const out = `// scripts/embed-html.mjs が生成する。編集しない。
export const indexHtml = ${JSON.stringify(html)}
export const buildBackendUrl = ${JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? "")}
export const buildPublishableKey = ${JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "")}
`
writeFileSync(new URL("../server/index-html.generated.mjs", import.meta.url), out)
