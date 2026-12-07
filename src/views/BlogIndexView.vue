<script setup>
import { onMounted, ref } from "vue"

import { formatDate, listPosts } from "../lib/posts.js"

const posts = ref([])
const state = ref("loading") // loading | ready | failed

onMounted(async () => {
  const { data, error } = await listPosts()
  if (error) {
    state.value = "failed"
    return
  }
  posts.value = data
  state.value = "ready"
})
</script>

<template>
  <main class="page">
    <section class="block block--first">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">{{ $t("title.blog") }}</h1>

      <p v-if="state === 'loading'" class="note">{{ $t("common.loading") }}</p>
      <p v-else-if="state === 'failed'" class="note">{{ $t("blog.loadFailed") }}</p>
      <p v-else-if="!posts.length" class="note">{{ $t("blog.none") }}</p>

      <ul v-else class="post-list">
        <li v-for="post in posts" :key="post.id">
          <RouterLink :to="`/blog/${post.slug}`">
            <time :datetime="post.published_at">{{ formatDate(post.published_at) }}</time>
            <h2>{{ post.title }}</h2>
            <p v-if="post.summary">{{ post.summary }}</p>
          </RouterLink>
        </li>
      </ul>
    </section>
  </main>
</template>
