import { intlLocale } from "../i18n.js"
import { backend } from "./backend.js"

const LIST_COLUMNS = "id, slug, title, summary, published_at"

// 公開済みの記事を新しい順に返す。下書きは RLS で管理者にしか返らないので、ここでも公開済みに絞る。
export async function listPosts({ limit } = {}) {
  let query = backend()
    .from("posts")
    .select(LIST_COLUMNS)
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
  if (limit) query = query.limit(limit)
  return query
}

export async function getPost(slug) {
  return backend().from("posts").select("*").eq("slug", slug).maybeSingle()
}

// 管理画面用。管理者には下書きも返る。
export async function listAllPosts() {
  return backend().from("posts").select(`${LIST_COLUMNS}, updated_at`).order("created_at", { ascending: false })
}

export async function getPostById(id) {
  return backend().from("posts").select("*").eq("id", id).single()
}

export async function createPost(fields) {
  return backend().from("posts").insert(fields).select().single()
}

export async function updatePost(id, fields) {
  return backend()
    .from("posts")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()
}

export async function deletePost(id) {
  return backend().from("posts").delete().eq("id", id).select()
}

const dateFormat = new Intl.DateTimeFormat(intlLocale, {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "long",
  day: "numeric",
})

export function formatDate(value) {
  return value ? dateFormat.format(new Date(value)) : ""
}
