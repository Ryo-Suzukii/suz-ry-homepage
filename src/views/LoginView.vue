<script setup>
import { computed, reactive, ref } from "vue"
import { useRoute, useRouter } from "vue-router"

import { t } from "../i18n.js"
import { backend } from "../lib/backend.js"
import { loadSession, safeNext } from "../lib/session.js"

const route = useRoute()
const router = useRouter()
const next = computed(() => safeNext(route.query.next))

const mode = ref("signin") // signin | signup | forgot
const form = reactive({ name: "", email: "", password: "" })
const busy = ref(false)
const message = ref("")
const done = ref("") // 送信を終えたときの案内

// Google ログインを出すのは、バックエンドが Google を設定している環境だけ
const googleEnabled = ref(false)
backend()
  .auth.getMethods()
  .then(({ data }) => {
    googleEnabled.value = !!data?.social?.some((p) => p.id === "google")
  })

function switchMode(value) {
  mode.value = value
  message.value = ""
  done.value = ""
}

async function google() {
  busy.value = true
  const { data, error } = await backend().auth.signIn.social({
    provider: "google",
    callbackURL: `${location.origin}${next.value}`,
  })
  if (error || !data?.url) {
    busy.value = false
    message.value = t("login.googleFailed")
    return
  }
  location.assign(data.url)
}

async function signIn() {
  busy.value = true
  message.value = ""
  const { error } = await backend().auth.signIn.email({ email: form.email, password: form.password })
  busy.value = false
  if (error) {
    message.value =
      error.code === "EMAIL_NOT_VERIFIED"
        ? t("login.notVerified")
        : t("login.wrong")
    return
  }
  form.password = ""
  await loadSession({ force: true })
  router.replace(next.value)
}

async function signUp() {
  busy.value = true
  message.value = ""
  const { error } = await backend().auth.signUp.email({
    name: form.name.trim(),
    email: form.email,
    password: form.password,
    callbackURL: `${location.origin}/login?verified=1&next=${encodeURIComponent(next.value)}`,
  })
  busy.value = false
  if (error) {
    message.value =
      error.code === "PASSWORD_TOO_SHORT"
        ? t("login.tooShort")
        : error.code === "INVALID_EMAIL"
          ? t("login.invalidEmail")
          : t("login.signupFailed")
    return
  }
  form.password = ""
  done.value = t("login.signupSent", { email: form.email })
}

async function forgot() {
  busy.value = true
  message.value = ""
  await backend().auth.requestPasswordReset({ email: form.email, redirectTo: `${location.origin}/reset-password` })
  busy.value = false
  // 登録の有無を明かさないため、結果にかかわらず同じ案内を出す
  done.value = t("login.forgotSent", { email: form.email })
}
</script>

<template>
  <main class="page">
    <section class="block block--first account">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">
        {{ mode === "signup" ? $t("login.titleSignup") : mode === "forgot" ? $t("login.titleForgot") : $t("login.titleSignin") }}
      </h1>

      <p v-if="route.query.verified" class="note">{{ $t("login.verified") }}</p>

      <div class="account-form">
        <template v-if="mode !== 'forgot' && googleEnabled">
          <button type="button" class="button-google" :disabled="busy" @click="google">{{ $t("login.google") }}</button>
          <p class="account-or">{{ $t("login.or") }}</p>
        </template>

        <p v-if="done" class="note">{{ done }}</p>

        <form v-else @submit.prevent="mode === 'signup' ? signUp() : mode === 'forgot' ? forgot() : signIn()">
          <label v-if="mode === 'signup'">
            {{ $t("login.name") }}
            <input v-model="form.name" type="text" maxlength="50" autocomplete="nickname" required />
          </label>
          <label>
            {{ $t("login.email") }}
            <input v-model="form.email" type="email" autocomplete="email" required />
          </label>
          <label v-if="mode !== 'forgot'">
            {{ $t("login.password") }}{{ mode === "signup" ? $t("login.passwordRule") : "" }}
            <input
              v-model="form.password"
              type="password"
              :minlength="mode === 'signup' ? 12 : undefined"
              :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'"
              required
            />
          </label>
          <button type="submit" :disabled="busy">
            {{ mode === "signup" ? $t("login.submitSignup") : mode === "forgot" ? $t("login.submitForgot") : $t("login.submitSignin") }}
          </button>
          <p v-if="message" class="note">{{ message }}</p>
        </form>

        <p class="account-links">
          <button v-if="mode !== 'signin'" type="button" class="link-button" @click="switchMode('signin')">{{ $t("login.toSignin") }}</button>
          <button v-if="mode !== 'signup'" type="button" class="link-button" @click="switchMode('signup')">{{ $t("login.toSignup") }}</button>
          <button v-if="mode === 'signin'" type="button" class="link-button" @click="switchMode('forgot')">{{ $t("login.toForgot") }}</button>
        </p>
        <i18n-t keypath="login.privacy" tag="p" class="note account-privacy" scope="global">
          <template #link><RouterLink to="/privacy">{{ $t("login.privacyLink") }}</RouterLink></template>
        </i18n-t>
      </div>
    </section>
  </main>
</template>
