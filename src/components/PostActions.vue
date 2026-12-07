<script setup>
import { computed, onMounted, ref, watch } from "vue"
import { useRoute } from "vue-router"

import { hasLiked, like, likeCount, unlike } from "../lib/reactions.js"
import { session } from "../lib/session.js"

const props = defineProps({ post: { type: Object, required: true } })
const route = useRoute()

const count = ref(null)
const liked = ref(false)
const busy = ref(false)
const copied = ref(false)

const pageUrl = computed(() => `${location.origin}/blog/${props.post.slug}`)
const xUrl = computed(
  () => `https://x.com/intent/post?text=${encodeURIComponent(props.post.title)}&url=${encodeURIComponent(pageUrl.value)}`,
)
const hatenaUrl = computed(
  () =>
    `https://b.hatena.ne.jp/add?mode=confirm&url=${encodeURIComponent(pageUrl.value)}&title=${encodeURIComponent(props.post.title)}`,
)

async function refresh() {
  const { data } = await likeCount(props.post.id)
  count.value = typeof data === "number" ? data : Number(data ?? 0)
  liked.value = session.user ? await hasLiked(props.post.id) : false
}

onMounted(refresh)
watch(() => session.user?.id, refresh)

async function toggle() {
  if (busy.value || !session.user) return
  busy.value = true
  const { error } = liked.value ? await unlike(props.post.id, session.user.id) : await like(props.post.id)
  if (!error) {
    liked.value = !liked.value
    count.value += liked.value ? 1 : -1
  }
  busy.value = false
}

async function copy() {
  await navigator.clipboard.writeText(pageUrl.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="post-actions">
    <button
      v-if="session.user"
      type="button"
      class="heart"
      :class="{ 'heart--on': liked }"
      :aria-pressed="liked"
      :disabled="busy"
      @click="toggle"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2.1 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.3 5 17.4 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z" />
      </svg>
      <span>{{ count ?? "" }}</span>
      <span class="visually-hidden">{{ liked ? $t("actions.unlike") : $t("actions.like") }}</span>
    </button>
    <RouterLink v-else class="heart" :to="{ path: '/login', query: { next: route.fullPath } }" :title="$t('actions.loginToLikeTitle')">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.6 5c2.1 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.3 5 17.4 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z" />
      </svg>
      <span>{{ count ?? "" }}</span>
      <span class="visually-hidden">{{ $t("actions.loginToLike") }}</span>
    </RouterLink>

    <div class="share" :aria-label="$t('actions.share')">
      <a :href="xUrl" target="_blank" rel="noopener" class="share__button">{{ $t("actions.postOnX") }}</a>
      <a :href="hatenaUrl" target="_blank" rel="noopener" class="share__button">{{ $t("actions.hatena") }}</a>
      <button type="button" class="share__button" @click="copy">{{ copied ? $t("actions.copied") : $t("actions.copy") }}</button>
    </div>
  </div>
</template>
