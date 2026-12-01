<script setup>
import { ref } from "vue"
import { useRoute } from "vue-router"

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
        ? "パスワードは 12 文字以上にしてください。"
        : "設定できませんでした。リンクの期限(1 時間)が切れているかもしれません。"
    return
  }
  done.value = true
}
</script>

<template>
  <main class="page">
    <section class="block block--first account">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">新しいパスワード</h1>

      <div class="account-form">
        <p v-if="!token" class="note">リンクが正しくありません。メールのリンクから開いてください。</p>
        <template v-else-if="done">
          <p class="note">パスワードを設定しました。</p>
          <p><RouterLink to="/login">ログインへ</RouterLink></p>
        </template>
        <form v-else @submit.prevent="save">
          <label>
            新しいパスワード(12 文字以上)
            <input v-model="password" type="password" minlength="12" autocomplete="new-password" required />
          </label>
          <button type="submit" :disabled="busy">設定する</button>
          <p v-if="message" class="note">{{ message }}</p>
        </form>
      </div>
    </section>
  </main>
</template>
