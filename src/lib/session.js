import { reactive } from "vue"

import { t } from "../i18n.js"
import { backend } from "./backend.js"

// ログイン状態をページ間で共有する。
// ready: 最初の確認が終わったか / user: ログイン中のユーザー(未ログインは null) / isAdmin: admins にいるか
export const session = reactive({ ready: false, user: null, isAdmin: false })

let loading = null

export function loadSession({ force = false } = {}) {
  if (loading && !force) return loading
  loading = (async () => {
    const { data } = await backend().auth.getSession()
    const user = data?.session?.user ?? null
    let isAdmin = false
    if (user) {
      const admin = await backend().from("admins").select("user_id").eq("user_id", user.id).maybeSingle()
      isAdmin = !!admin.data
    }
    Object.assign(session, { ready: true, user, isAdmin })
    return session
  })()
  return loading
}

export async function signOut() {
  await backend().auth.signOut()
  Object.assign(session, { ready: true, user: null, isAdmin: false })
}

export function displayName(user) {
  return user?.name?.trim() || user?.email?.split("@")[0] || t("common.anonymous")
}

// ログイン後に戻るページ。サイト内のパスだけを受け付ける。
export function safeNext(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/"
}
