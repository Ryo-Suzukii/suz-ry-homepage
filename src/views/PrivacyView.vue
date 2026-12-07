<script setup>
import { links } from "../data/profile.js"
</script>

<template>
  <main class="page">
    <article class="block block--first">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">{{ $t("title.privacy") }}</h1>

      <div class="prose">
        <p>{{ $t("privacy.intro") }}</p>

        <h2>{{ $t("privacy.dataTitle") }}</h2>
        <ul>
          <li v-for="(item, i) in $tm('privacy.data')" :key="i">{{ $rt(item) }}</li>
        </ul>

        <h2>{{ $t("privacy.useTitle") }}</h2>
        <ul>
          <li v-for="(item, i) in $tm('privacy.use')" :key="i">{{ $rt(item) }}</li>
        </ul>
        <p>{{ $t("privacy.noThirdParty") }}</p>

        <h2>{{ $t("privacy.storageTitle") }}</h2>
        <p>{{ $t("privacy.storage") }}</p>

        <h2>{{ $t("privacy.deleteTitle") }}</h2>
        <p>{{ $t("privacy.delete") }}</p>

        <h2>{{ $t("privacy.contactTitle") }}</h2>
        <ul>
          <li v-for="link in links" :key="link.name">
            <a :href="link.url" rel="noopener">{{ link.name }} ({{ link.id }})</a>
          </li>
        </ul>
      </div>
    </article>
  </main>
</template>
