<script setup>
import { onMounted, ref } from "vue"

import { games, links, stack, tools, works } from "../data/profile.js"
import { pick } from "../i18n.js"
import { formatDate, listPosts } from "../lib/posts.js"

const latest = ref([])

onMounted(async () => {
  const { data } = await listPosts({ limit: 3 })
  latest.value = data ?? []
})
</script>

<template>
  <main class="page">
    <header class="hero">
      <h1 class="hero__name">Ryo Suzuki</h1>
      <p class="hero__handle">hayaa</p>
      <p class="hero__lead">{{ $t("home.leadA") }}<wbr />{{ $t("home.leadB") }}</p>
    </header>

    <section class="block">
      <h2>{{ $t("home.nowTitle") }}</h2>
      <p>{{ $t("home.now1") }}</p>
      <p>{{ $t("home.now2") }}</p>
      <ul class="stack" :aria-label="$t('home.stackLabel')">
        <li v-for="name in stack" :key="name">{{ name }}</li>
      </ul>
    </section>

    <section class="block">
      <h2>{{ $t("home.worksTitle") }}</h2>
      <p>{{ $t("home.worksLead") }}</p>
      <ul class="works">
        <li v-for="work in works" :key="pick(work.name)">
          <h3>{{ pick(work.name) }}</h3>
          <p>{{ pick(work.body) }}</p>
          <p class="works__made">{{ work.made.join($t("sky.listSep")) }}</p>
        </li>
      </ul>
    </section>

    <section class="block">
      <h2>{{ $t("home.likesTitle") }}</h2>
      <p>{{ $t("home.likes1") }}</p>
      <p>{{ $t("home.likes2") }}</p>
      <ul class="games">
        <li v-for="game in games" :key="game.name">
          {{ game.name }}<small v-if="game.note">{{ pick(game.note) }}</small>
        </li>
      </ul>
    </section>

    <section class="block">
      <h2>{{ $t("home.toolsTitle") }}</h2>
      <dl class="tools">
        <div v-for="tool in tools" :key="pick(tool.kind)">
          <dt>{{ pick(tool.kind) }}</dt>
          <dd>{{ pick(tool.items) }}</dd>
        </div>
      </dl>
    </section>

    <section class="block">
      <h2>{{ $t("home.skyTitle") }}</h2>
      <p>{{ $t("home.sky1") }}</p>
      <ul class="facts">
        <li v-for="(fact, i) in $tm('home.skyFacts')" :key="i">{{ $rt(fact) }}</li>
      </ul>
      <i18n-t keypath="home.skyCredit" tag="p" class="credit" scope="global">
        <template #d3><a href="https://github.com/ofrohn/d3-celestial">d3-celestial</a></template>
        <template #ae><a href="https://github.com/cosinekitty/astronomy">Astronomy Engine</a></template>
      </i18n-t>
    </section>

    <section v-if="latest.length" class="block">
      <h2>{{ $t("home.postsTitle") }}</h2>
      <ul class="posts">
        <li v-for="post in latest" :key="post.slug">
          <RouterLink :to="`/blog/${post.slug}`">{{ post.title }}</RouterLink>
          <time :datetime="post.published_at">{{ formatDate(post.published_at) }}</time>
        </li>
      </ul>
      <p><RouterLink to="/blog">{{ $t("home.allPosts") }}</RouterLink></p>
    </section>

    <footer class="block block--last">
      <h2>{{ $t("home.contactTitle") }}</h2>
      <ul class="links">
        <li v-for="link in links" :key="link.name">
          <a :href="link.url" rel="noopener">{{ link.name }}<small>{{ link.id }}</small></a>
        </li>
      </ul>
      <p class="credit">{{ $t("home.handleNote") }}</p>
    </footer>
  </main>
</template>
