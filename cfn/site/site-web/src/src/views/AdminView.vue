<script setup>
import { computed, onMounted, reactive, ref } from "vue"

import { backend } from "../lib/backend.js"
import { renderMarkdown } from "../lib/markdown.js"
import { createPost, deletePost, formatDate, getPostById, listAllPosts, updatePost } from "../lib/posts.js"

// checking | signed-out | not-admin | ready | failed
const state = ref("checking")
const message = ref("")
const busy = ref(false)

const login = reactive({ email: "", password: "" })
const posts = ref([])

const empty = () => ({ id: null, title: "", slug: "", summary: "", body: "", published: false, published_at: null })
const draft = reactive(empty())
const editing = ref(false)
const tab = ref("write") // write | preview
const preview = computed(() => renderMarkdown(draft.body))

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

onMounted(checkSession)

async function checkSession() {
  state.value = "checking"
  const { data, error } = await backend().auth.getSession()
  if (error) return fail("ログイン状態を確かめられませんでした。")
  const user = data?.session?.user
  if (!user) {
    state.value = "signed-out"
    return
  }
  // admins は RLS で自分の行しか見えない。行があれば管理者。
  const admin = await backend().from("admins").select("user_id").eq("user_id", user.id).maybeSingle()
  if (admin.error) return fail("管理者かどうかを確かめられませんでした。")
  if (!admin.data) {
    state.value = "not-admin"
    return
  }
  state.value = "ready"
  await refresh()
}

async function signIn() {
  busy.value = true
  message.value = ""
  const { error } = await backend().auth.signIn.email({ email: login.email, password: login.password })
  busy.value = false
  if (error) {
    message.value = "メールアドレスかパスワードが違います。"
    return
  }
  login.password = ""
  await checkSession()
}

async function signOut() {
  await backend().auth.signOut()
  editing.value = false
  state.value = "signed-out"
}

async function refresh() {
  const { data, error } = await listAllPosts()
  if (error) return fail("記事の一覧を読み込めませんでした。")
  posts.value = data
}

function fail(text) {
  state.value = "failed"
  message.value = text
}

function startNew() {
  Object.assign(draft, empty())
  tab.value = "write"
  message.value = ""
  editing.value = true
}

async function edit(id) {
  const { data, error } = await getPostById(id)
  if (error) {
    message.value = "記事を開けませんでした。"
    return
  }
  Object.assign(draft, data, { published: !!data.published_at })
  tab.value = "write"
  message.value = ""
  editing.value = true
}

async function save() {
  message.value = ""
  if (!draft.title.trim()) return (message.value = "タイトルを入れてください。")
  if (!SLUG.test(draft.slug)) return (message.value = "URL は半角英小文字・数字・ハイフンで書いてください(例: first-post)。")

  const fields = {
    title: draft.title.trim(),
    slug: draft.slug,
    summary: draft.summary.trim(),
    body: draft.body,
    // 公開にした瞬間の時刻を公開日にする。公開済みの記事は公開日を変えない。
    published_at: draft.published ? (draft.published_at ?? new Date().toISOString()) : null,
  }

  busy.value = true
  const { data, error } = draft.id ? await updatePost(draft.id, fields) : await createPost(fields)
  busy.value = false
  if (error) {
    message.value =
      error.code === "WRITE_CONFLICT" ? "同じ URL の記事がすでにあります。" : "保存できませんでした。"
    return
  }
  Object.assign(draft, data, { published: !!data.published_at })
  message.value = "保存しました。"
  await refresh()
}

async function remove() {
  if (!draft.id || !window.confirm(`「${draft.title}」を削除します。元に戻せません。`)) return
  busy.value = true
  const { error } = await deletePost(draft.id)
  busy.value = false
  if (error) {
    message.value = "削除できませんでした。"
    return
  }
  editing.value = false
  message.value = ""
  await refresh()
}
</script>

<template>
  <main class="page">
    <section class="block block--first admin">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">管理</h1>

      <p v-if="state === 'checking'" class="note">確かめています…</p>

      <form v-else-if="state === 'signed-out'" class="admin-form admin-login" @submit.prevent="signIn">
        <label>
          メールアドレス
          <input v-model="login.email" type="email" autocomplete="username" required />
        </label>
        <label>
          パスワード
          <input v-model="login.password" type="password" autocomplete="current-password" required />
        </label>
        <button type="submit" :disabled="busy">ログイン</button>
        <p v-if="message" class="note">{{ message }}</p>
      </form>

      <template v-else-if="state === 'not-admin'">
        <p class="note">このアカウントには、記事を書く権限がありません。</p>
        <button type="button" class="button-quiet" @click="signOut">ログアウト</button>
      </template>

      <p v-else-if="state === 'failed'" class="note">{{ message }}</p>

      <template v-else-if="!editing">
        <div class="admin-bar">
          <button type="button" @click="startNew">新しい記事</button>
          <button type="button" class="button-quiet" @click="signOut">ログアウト</button>
        </div>
        <p v-if="message" class="note">{{ message }}</p>
        <p v-if="!posts.length" class="note">まだ記事はありません。</p>
        <ul class="admin-list">
          <li v-for="post in posts" :key="post.id">
            <button type="button" @click="edit(post.id)">{{ post.title }}</button>
            <small>{{ post.published_at ? `公開 ${formatDate(post.published_at)}` : "下書き" }}</small>
          </li>
        </ul>
      </template>

      <form v-else class="admin-form" @submit.prevent="save">
        <div class="admin-bar">
          <button type="button" class="button-quiet" @click="editing = false">一覧へ戻る</button>
          <RouterLink v-if="draft.id" :to="`/blog/${draft.slug}`" target="_blank">ページを開く</RouterLink>
        </div>

        <label>
          タイトル
          <input v-model="draft.title" type="text" maxlength="200" required />
        </label>
        <label>
          URL(/blog/ のあと)
          <input v-model="draft.slug" type="text" placeholder="first-post" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
        </label>
        <label>
          ひとこと(一覧に出る説明)
          <input v-model="draft.summary" type="text" maxlength="300" />
        </label>

        <div class="admin-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="tab === 'write'" @click="tab = 'write'">書く</button>
          <button type="button" role="tab" :aria-selected="tab === 'preview'" @click="tab = 'preview'">
            プレビュー
          </button>
        </div>
        <textarea v-if="tab === 'write'" v-model="draft.body" rows="24" spellcheck="false" placeholder="Markdown で書きます" />
        <div v-else class="prose admin-preview" v-html="preview" />

        <label class="admin-check">
          <input v-model="draft.published" type="checkbox" />
          公開する
        </label>

        <div class="admin-bar">
          <button type="submit" :disabled="busy">保存</button>
          <button v-if="draft.id" type="button" class="button-danger" :disabled="busy" @click="remove">削除</button>
        </div>
        <p v-if="message" class="note">{{ message }}</p>
      </form>
    </section>
  </main>
</template>
