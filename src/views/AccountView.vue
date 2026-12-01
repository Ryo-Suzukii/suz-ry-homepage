<script setup>
import { onMounted, ref } from "vue"
import { useRouter } from "vue-router"

import { backend } from "../lib/backend.js"
import { displayName, loadSession, session, signOut } from "../lib/session.js"

const router = useRouter()
const name = ref("")
const busy = ref(false)
const message = ref("")

onMounted(async () => {
  await loadSession()
  if (!session.user) {
    router.replace({ path: "/login", query: { next: "/account" } })
    return
  }
  name.value = displayName(session.user)
})

async function save() {
  busy.value = true
  message.value = ""
  const { error } = await backend().auth.updateUser({ name: name.value.trim() })
  busy.value = false
  if (error) {
    message.value = "保存できませんでした。"
    return
  }
  await loadSession({ force: true })
  message.value = "保存しました。これから書くコメントに、この名前が出ます。"
}

async function leave() {
  await signOut()
  router.replace("/")
}
</script>

<template>
  <main class="page">
    <section class="block block--first account">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">アカウント</h1>

      <p v-if="!session.user" class="note">確かめています…</p>
      <div v-else class="account-form">
        <p class="note">{{ session.user.email }} でログインしています。</p>
        <form @submit.prevent="save">
          <label>
            表示名(コメントに出ます)
            <input v-model="name" type="text" maxlength="50" required />
          </label>
          <button type="submit" :disabled="busy">保存</button>
          <p v-if="message" class="note">{{ message }}</p>
        </form>
        <p class="account-links">
          <RouterLink v-if="session.isAdmin" to="/admin">記事の管理</RouterLink>
          <button type="button" class="link-button" @click="leave">ログアウト</button>
        </p>
      </div>
    </section>
  </main>
</template>
