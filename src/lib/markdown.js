import MarkdownIt from "markdown-it"

// html: false で、本文に書いた HTML タグはそのまま文字として表示する。
// javascript: などのリンクは markdown-it が弾く。
const md = new MarkdownIt({ html: false, linkify: true, typographer: false })

const defaultLinkOpen = md.renderer.rules.link_open ?? ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet("href") ?? ""
  if (/^https?:\/\//.test(href)) tokens[idx].attrSet("rel", "noopener")
  return defaultLinkOpen(tokens, idx, options, env, self)
}

export function renderMarkdown(source) {
  return md.render(source ?? "")
}
