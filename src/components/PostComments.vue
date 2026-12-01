<script setup>
import { onMounted, ref } from "vue"
import { useRoute } from "vue-router"

import { formatDate } from "../lib/posts.js"
import { addComment, deleteComment, listComments } from "../lib/reactions.js"
import { displayName, session } from "../lib/session.js"

const props = defineProps({ postId: { type: Number, required: true } })
const route = useRoute()

const comments = ref([])
const state = ref("loading") // loading | ready | failed
const body = ref("")
const busy = ref(false)
const message = ref("")

onMounted(async () => {
  const { data, error } = await listComments(props.postId)
  if (error) {
    state.value = "failed"
    return
  }
  comments.value = data
  state.value = "ready"
})

async function submit() {
  const text = body.value.trim()
  if (!text) return
  busy.value = true
  message.value = ""
  const { data, error } = await addComment(props.postId, displayName(session.user), text)
  busy.value = false
  if (error) {
    message.value = "コメントを送れませんでした。"
    return
  }
  comments.value.push(data)
  body.value = ""
}

async function remove(comment) {
  if (!window.confirm("このコメントを削除します。元に戻せません。")) return
  const { data, error } = await deleteComment(comment.id)
  if (error || !data?.length) {
    message.value = "削除できませんでした。"
    return
  }
  comments.value = comments.value.filter((c) => c.id !== comment.id)
}

const canDelete = (comment) => session.user && (session.isAdmin || comment.user_id === session.user.id)
</script>

<template>
  <section class="comments" aria-labelledby="comments-title">
    <h2 id="comments-title">コメント</h2>

    <p v-if="state === 'loading'" class="note">読み込んでいます…</p>
    <p v-else-if="state === 'failed'" class="note">コメントを読み込めませんでした。</p>
    <p v-else-if="!comments.length" class="note">まだコメントはありません。</p>

    <ol v-if="comments.length" class="comment-list">
      <li v-for="comment in comments" :key="comment.id">
        <p class="comment-meta">
          <span class="comment-author">{{ comment.author_name }}</span>
          <time :datetime="comment.created_at">{{ formatDate(comment.created_at) }}</time>
          <button v-if="canDelete(comment)" type="button" class="link-button" @click="remove(comment)">削除</button>
        </p>
        <p class="comment-body">{{ comment.body }}</p>
      </li>
    </ol>

    <form v-if="session.user" class="comment-form" @submit.prevent="submit">
      <label>
        {{ displayName(session.user) }} としてコメントする
        <textarea v-model="body" rows="4" maxlength="2000" required />
      </label>
      <button type="submit" :disabled="busy">送る</button>
      <p v-if="message" class="note">{{ message }}</p>
    </form>
    <p v-else-if="session.ready" class="note">
      <RouterLink :to="{ path: '/login', query: { next: route.fullPath } }">ログイン</RouterLink>するとコメントを書けます。
    </p>
  </section>
</template>
