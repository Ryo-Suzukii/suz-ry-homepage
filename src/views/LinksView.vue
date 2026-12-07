<script setup>
import SocialIcon from "../components/SocialIcon.vue"
import { socials } from "../data/profile.js"
</script>

<template>
  <main class="page">
    <section class="block block--first social">
      <h1 class="qr__name">Ryo Suzuki</h1>
      <p class="qr__handle">hayaa</p>
      <p class="social__lead">{{ $t("home.leadA") }}<wbr />{{ $t("home.leadB") }}</p>

      <ul class="social__list">
        <li v-for="item in socials" :key="item.name">
          <a :href="item.url" rel="noopener">
            <span class="social__name"><SocialIcon :name="item.icon" />{{ item.name }}</span>
            <span class="social__id">{{ item.id }}</span>
          </a>
        </li>
      </ul>

      <p class="social__home"><RouterLink to="/">{{ $t("links.home") }}</RouterLink></p>
    </section>
  </main>
</template>
