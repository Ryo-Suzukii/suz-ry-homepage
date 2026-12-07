<script setup>
import { computed, onMounted, reactive, ref } from "vue"

import { t } from "../i18n.js"
import { renderMarkdown } from "../lib/markdown.js"
import { createPost, deletePost, formatDate, getPostById, listAllPosts, updatePost } from "../lib/posts.js"
import { loadSession, signOut as endSession } from "../lib/session.js"

// checking | signed-out | not-admin | ready | failed
const state = ref("checking")
const message = ref("")
const busy = ref(false)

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
  // admins は RLS で自分の行しか見えない。行があれば管理者。
  const current = await loadSession()
  if (!current.user) {
    state.value = "signed-out"
    return
  }
  if (!current.isAdmin) {
    state.value = "not-admin"
    return
  }
  state.value = "ready"
  await refresh()
}

async function signOut() {
  await endSession()
  editing.value = false
  state.value = "signed-out"
}

async function refresh() {
  const { data, error } = await listAllPosts()
  if (error) return fail(t("admin.listFailed"))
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
    message.value = t("admin.openFailed")
    return
  }
  Object.assign(draft, data, { published: !!data.published_at })
  tab.value = "write"
  message.value = ""
  editing.value = true
}

async function save() {
  message.value = ""
  if (!draft.title.trim()) return (message.value = t("admin.needTitle"))
  if (!SLUG.test(draft.slug)) return (message.value = t("admin.badSlug"))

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
      error.code === "WRITE_CONFLICT" ? t("admin.slugTaken") : t("admin.saveFailed")
    return
  }
  Object.assign(draft, data, { published: !!data.published_at })
  message.value = t("common.saved")
  await refresh()
}

async function remove() {
  if (!draft.id || !window.confirm(t("admin.confirmDelete", { title: draft.title }))) return
  busy.value = true
  const { error } = await deletePost(draft.id)
  busy.value = false
  if (error) {
    message.value = t("common.deleteFailed")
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
      <h1 class="page-title">{{ $t("title.admin") }}</h1>

      <p v-if="state === 'checking'" class="note">{{ $t("common.checking") }}</p>

      <i18n-t v-else-if="state === 'signed-out'" keypath="admin.signInFirst" tag="p" class="note" scope="global">
        <template #login>
          <RouterLink :to="{ path: '/login', query: { next: '/admin' } }">{{ $t("common.login") }}</RouterLink>
        </template>
      </i18n-t>

      <template v-else-if="state === 'not-admin'">
        <p class="note">{{ $t("admin.notAdmin") }}</p>
        <button type="button" class="button-quiet" @click="signOut">{{ $t("common.logout") }}</button>
      </template>

      <p v-else-if="state === 'failed'" class="note">{{ message }}</p>

      <template v-else-if="!editing">
        <div class="admin-bar">
          <button type="button" @click="startNew">{{ $t("admin.newPost") }}</button>
          <button type="button" class="button-quiet" @click="signOut">{{ $t("common.logout") }}</button>
        </div>
        <p v-if="message" class="note">{{ message }}</p>
        <p v-if="!posts.length" class="note">{{ $t("blog.none") }}</p>
        <ul class="admin-list">
          <li v-for="post in posts" :key="post.id">
            <button type="button" @click="edit(post.id)">{{ post.title }}</button>
            <small>{{ post.published_at ? $t("admin.published", { date: formatDate(post.published_at) }) : $t("blog.draft") }}</small>
          </li>
        </ul>
      </template>

      <form v-else class="admin-form" @submit.prevent="save">
        <div class="admin-bar">
          <button type="button" class="button-quiet" @click="editing = false">{{ $t("admin.back") }}</button>
          <RouterLink v-if="draft.id" :to="`/blog/${draft.slug}`" target="_blank">{{ $t("admin.openPage") }}</RouterLink>
        </div>

        <label>
          {{ $t("admin.postTitle") }}
          <input v-model="draft.title" type="text" maxlength="200" required />
        </label>
        <label>
          {{ $t("admin.slug") }}
          <input v-model="draft.slug" type="text" placeholder="first-post" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
        </label>
        <label>
          {{ $t("admin.summary") }}
          <input v-model="draft.summary" type="text" maxlength="300" />
        </label>

        <div class="admin-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="tab === 'write'" @click="tab = 'write'">{{ $t("admin.write") }}</button>
          <button type="button" role="tab" :aria-selected="tab === 'preview'" @click="tab = 'preview'">
            {{ $t("admin.preview") }}
          </button>
        </div>
        <textarea v-if="tab === 'write'" v-model="draft.body" rows="24" spellcheck="false" :placeholder="$t('admin.bodyPlaceholder')" />
        <div v-else class="prose admin-preview" v-html="preview" />

        <label class="admin-check">
          <input v-model="draft.published" type="checkbox" />
          {{ $t("admin.publish") }}
        </label>

        <div class="admin-bar">
          <button type="submit" :disabled="busy">{{ $t("common.save") }}</button>
          <button v-if="draft.id" type="button" class="button-danger" :disabled="busy" @click="remove">{{ $t("common.delete") }}</button>
        </div>
        <p v-if="message" class="note">{{ message }}</p>
      </form>
    </section>
  </main>
</template>
