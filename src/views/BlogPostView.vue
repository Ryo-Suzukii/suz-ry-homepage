<script setup>
import { computed, ref, watch } from "vue"
import { useRoute } from "vue-router"

import PostActions from "../components/PostActions.vue"
import PostComments from "../components/PostComments.vue"
import { renderMarkdown } from "../lib/markdown.js"
import { formatDate, getPost } from "../lib/posts.js"
import { t } from "../i18n.js"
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
      setTitle(t("title.blog"))
      return
    }
    post.value = data
    state.value = data ? "ready" : "missing"
    setTitle(data ? data.title : t("title.notFound"))
  },
  { immediate: true },
)
</script>

<template>
  <main class="page">
    <article class="block block--first">
      <p class="crumb"><RouterLink to="/blog">{{ $t("title.blog") }}</RouterLink></p>

      <p v-if="state === 'loading'" class="note">{{ $t("common.loading") }}</p>
      <p v-else-if="state === 'failed'" class="note">{{ $t("blog.loadFailed") }}</p>
      <template v-else-if="state === 'missing'">
        <h1 class="page-title">{{ $t("title.notFound") }}</h1>
        <p class="note">{{ $t("blog.missing") }}</p>
      </template>

      <template v-else>
        <header class="post-head">
          <h1 class="page-title">{{ post.title }}</h1>
          <p v-if="post.published_at" class="post-date">
            <time :datetime="post.published_at">{{ formatDate(post.published_at) }}</time>
          </p>
          <p v-else class="post-date">{{ $t("blog.draft") }}</p>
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
