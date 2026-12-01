import { backend } from "./backend.js"

export async function likeCount(postId) {
  return backend().rpc("post_like_count", { p_post_id: postId })
}

// RLS で自分のハートしか返らない
export async function hasLiked(postId) {
  const { data } = await backend().from("likes").select("post_id").eq("post_id", postId).maybeSingle()
  return !!data
}

export async function like(postId) {
  return backend().from("likes").insert({ post_id: postId })
}

export async function unlike(postId, userId) {
  return backend().from("likes").delete().eq("post_id", postId).eq("user_id", userId)
}

export async function listComments(postId) {
  return backend()
    .from("comments")
    .select("id, user_id, author_name, body, created_at")
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
}

export async function addComment(postId, authorName, body) {
  return backend()
    .from("comments")
    .insert({ post_id: postId, author_name: authorName, body })
    .select("id, user_id, author_name, body, created_at")
    .single()
}

export async function deleteComment(id) {
  return backend().from("comments").delete().eq("id", id).select("id")
}
