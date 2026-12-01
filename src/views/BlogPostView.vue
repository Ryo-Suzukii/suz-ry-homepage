<script setup>
import { computed, ref, watch } from "vue"
import { useRoute } from "vue-router"

import PostActions from "../components/PostActions.vue"
import PostComments from "../components/PostComments.vue"
import { renderMarkdown } from "../lib/markdown.js"
import { formatDate, getPost } from "../lib/posts.js"
import { setTitle } from "../router.js"

const route = useRoute()
const post = ref(null)
const state = ref("loading") // loading | ready | missing | failed

const html = computed(() => renderMarkdown(post.value?.body))

watch(
  () => route.params.slug,
  async (slug) => {
    if (!slug) return
    state.value = "loading"
    const { data, error } = await getPost(slug)
    if (error) {
      state.value = "failed"
      setTitle("ブログ")
      return
    }
    post.value = data
    state.value = data ? "ready" : "missing"
    setTitle(data ? data.title : "見つかりません")
  },
  { immediate: true },
)
</script>

<template>
  <main class="page">
    <article class="block block--first">
      <p class="crumb"><RouterLink to="/blog">ブログ</RouterLink></p>

      <p v-if="state === 'loading'" class="note">読み込んでいます…</p>
      <p v-else-if="state === 'failed'" class="note">
        記事を読み込めませんでした。しばらくしてから開き直してください。
      </p>
      <template v-else-if="state === 'missing'">
        <h1 class="page-title">見つかりません</h1>
        <p class="note">この記事はありません。</p>
      </template>

      <template v-else>
        <header class="post-head">
          <h1 class="page-title">{{ post.title }}</h1>
          <p v-if="post.published_at" class="post-date">
            <time :datetime="post.published_at">{{ formatDate(post.published_at) }}</time>
          </p>
          <p v-else class="post-date">下書き</p>
        </header>
        <!-- 本文は markdown-it が HTML を無効にして描画したもの -->
        <div class="prose" v-html="html" />
        <template v-if="post.published_at">
          <PostActions :key="`actions-${post.id}`" :post="post" />
          <PostComments :key="`comments-${post.id}`" :post-id="post.id" />
        </template>
      </template>
    </article>
  </main>
</template>
