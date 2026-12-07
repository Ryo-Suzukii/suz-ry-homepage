<script setup>
import { socials } from "../data/profile.js"
</script>

<template>
  <main class="page">
    <section class="block block--first social">
      <h1 class="qr__name">Ryo Suzuki</h1>
      <p class="qr__handle">hayaa</p>
      <p class="social__lead">船の世界で、<wbr />AIエージェントをつくっています。</p>

      <ul class="social__list">
        <li v-for="item in socials" :key="item.name">
          <a :href="item.url" rel="noopener">
            <span class="social__name">{{ item.name }}</span>
            <span class="social__id">{{ item.id }}</span>
          </a>
        </li>
      </ul>

      <p class="social__home"><RouterLink to="/">ホームページを見る</RouterLink></p>
    </section>
  </main>
</template>
