<script setup>
import { ref } from "vue"
import { useRoute } from "vue-router"

import { t } from "../i18n.js"
import { backend } from "../lib/backend.js"

const route = useRoute()
const token = typeof route.query.token === "string" ? route.query.token : ""
const password = ref("")
const busy = ref(false)
const message = ref("")
const done = ref(false)

async function save() {
  busy.value = true
  message.value = ""
  const { error } = await backend().auth.resetPassword({ token, newPassword: password.value })
  busy.value = false
  if (error) {
    message.value =
      error.code === "PASSWORD_TOO_SHORT"
        ? t("reset.tooShort")
        : t("reset.failed")
    return
  }
  done.value = true
}
</script>

<template>
  <main class="page">
    <section class="block block--first account">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">{{ $t("title.resetPassword") }}</h1>

      <div class="account-form">
        <p v-if="!token" class="note">{{ $t("reset.badLink") }}</p>
        <template v-else-if="done">
          <p class="note">{{ $t("reset.done") }}</p>
          <p><RouterLink to="/login">{{ $t("reset.toLogin") }}</RouterLink></p>
        </template>
        <form v-else @submit.prevent="save">
          <label>
            {{ $t("reset.password") }}
            <input v-model="password" type="password" minlength="12" autocomplete="new-password" required />
          </label>
          <button type="submit" :disabled="busy">{{ $t("reset.submit") }}</button>
          <p v-if="message" class="note">{{ message }}</p>
        </form>
      </div>
    </section>
  </main>
</template>
