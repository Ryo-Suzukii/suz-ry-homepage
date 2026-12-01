<script setup>
import { useRoute } from "vue-router"

import SkyCanvas from "./components/SkyCanvas.vue"
import { displayName, session } from "./lib/session.js"

const route = useRoute()
</script>

<template>
  <SkyCanvas />
  <nav class="account-nav" aria-label="アカウント">
    <template v-if="session.ready">
      <RouterLink v-if="session.user" to="/account">{{ displayName(session.user) }}</RouterLink>
      <RouterLink
        v-else-if="route.path !== '/login'"
        :to="{ path: '/login', query: route.path === '/' ? {} : { next: route.fullPath } }"
      >
        ログイン
      </RouterLink>
    </template>
  </nav>
  <RouterView />
</template>
