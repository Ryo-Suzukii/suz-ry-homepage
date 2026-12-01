// /blog と /blog/:slug のリクエストだけを受け、記事のタイトルと説明を <meta> に入れた index.html を返す。
// X などのクローラーは JavaScript を動かさないので、共有カードに記事の内容を出すにはここで埋める必要がある。
// ページの中身は今までどおりブラウザの Vue が描く。
import { createServer } from "node:http"

import { createClient } from "@aws-amplifygen3/backend-client-js"

import { buildBackendUrl, buildPublishableKey, indexHtml } from "./index-html.generated.mjs"

const SITE = "Ryo Suzuki (hayaa)"
const PRODUCTION_DEFAULT_HOST = "hayaa.amplify.app"
const CANONICAL_HOST = "www.hayaa.jp"
const BACKEND_TIMEOUT_MS = 3000

const backend = createClient(
  process.env.AMPLIFY_BACKEND_URL || buildBackendUrl,
  process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || buildPublishableKey,
)

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

// Markdown の記号を落として、説明に使う最初の数十文字を取る
function excerpt(markdown, length = 110) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  return text.length > length ? `${text.slice(0, length)}…` : text
}

function withTimeout(promise) {
  return Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve({ data: null, error: "timeout" }), BACKEND_TIMEOUT_MS))])
}

async function metaFor(pathname, origin) {
  const url = `${origin}${pathname}`
  const image = `${origin}/og.png`
  const base = { url, image, type: "website", title: `ブログ | ${SITE}`, description: `${SITE} のブログです。` }

  const match = pathname.match(/^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)
  if (!match) return base

  // 未ログイン(anon)として読むので、RLS で公開済みの記事しか返らない
  const { data } = await withTimeout(
    backend.from("posts").select("title, summary, body, published_at").eq("slug", match[1]).maybeSingle(),
  )
  if (!data) return base
  return {
    url,
    image,
    type: "article",
    title: `${data.title} | ${SITE}`,
    description: data.summary || excerpt(data.body ?? ""),
    publishedTime: data.published_at,
  }
}

function render(meta) {
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:type" content="${meta.type}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.url)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
  ]
  if (meta.publishedTime) tags.push(`<meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}" />`)
  return indexHtml.replace(/<!-- og:start[\s\S]*?<!-- og:end -->/, tags.join("\n    "))
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { allow: "GET, HEAD" }).end()
    return
  }
  const host = request.headers["x-forwarded-host"] || request.headers.host || "www.hayaa.jp"
  const proto = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https"
  const { pathname, search } = new URL(request.url ?? "/", "http://x")

  // 本番の既定の URL で開かれたら、独自ドメインの同じページへ移す
  if (host === PRODUCTION_DEFAULT_HOST) {
    response.writeHead(301, { location: `https://${CANONICAL_HOST}${pathname}${search}` }).end()
    return
  }

  let html = indexHtml
  try {
    html = render(await metaFor(pathname, `${proto}://${host}`))
  } catch (error) {
    console.error("og: falling back to the plain page", error)
  }
  response.writeHead(200, {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "public, max-age=0, s-maxage=60",
  })
  response.end(request.method === "HEAD" ? undefined : html)
})

server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1")
