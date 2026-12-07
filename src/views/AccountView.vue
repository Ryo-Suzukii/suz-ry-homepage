<script setup>
import { onMounted, ref } from "vue"
import { useRouter } from "vue-router"

import { backend } from "../lib/backend.js"
import { t } from "../i18n.js"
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
    message.value = t("account.saveFailed")
    return
  }
  await loadSession({ force: true })
  message.value = t("account.savedName")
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
      <h1 class="page-title">{{ $t("title.account") }}</h1>

      <p v-if="!session.user" class="note">{{ $t("common.checking") }}</p>
      <div v-else class="account-form">
        <p class="note">{{ $t("account.signedInAs", { email: session.user.email }) }}</p>
        <form @submit.prevent="save">
          <label>
            {{ $t("account.name") }}
            <input v-model="name" type="text" maxlength="50" required />
          </label>
          <button type="submit" :disabled="busy">{{ $t("common.save") }}</button>
          <p v-if="message" class="note">{{ message }}</p>
        </form>
        <p class="account-links">
          <RouterLink v-if="session.isAdmin" to="/admin">{{ $t("account.admin") }}</RouterLink>
          <button type="button" class="link-button" @click="leave">{{ $t("common.logout") }}</button>
        </p>
      </div>
    </section>
  </main>
</template>
