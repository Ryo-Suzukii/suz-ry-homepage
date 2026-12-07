<script setup>
import QRCode from "qrcode"
import { onBeforeUnmount, onMounted, ref } from "vue"

// 自分のスマホで開いて相手に見せるページ。読み取ると /links が開く
const TARGET = "https://www.hayaa.jp/links"

const svg = ref("")
let wakeLock = null

onMounted(async () => {
  // 白地に黒。暗い背景で白黒を反転すると読めないカメラがあるので、色はページに合わせない
  svg.value = await QRCode.toString(TARGET, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#04060c", light: "#ffffff" },
  })
  // 見せている間に画面が消えないようにする(対応していないブラウザでは何もしない)
  try {
    wakeLock = await navigator.wakeLock?.request("screen")
  } catch {
    wakeLock = null
  }
})

onBeforeUnmount(() => {
  wakeLock?.release()
})
</script>

<template>
  <main class="page">
    <section class="block block--first qr">
      <h1 class="qr__name">Ryo Suzuki</h1>
      <p class="qr__handle">hayaa</p>
      <!-- qrcode が生成した SVG -->
      <div class="qr__code" role="img" aria-label="www.hayaa.jp/links を開く QR コード" v-html="svg" />
      <p class="note">読み取ると、SNS へのリンクが開きます</p>
      <p class="qr__url">www.hayaa.jp/links</p>
    </section>
  </main>
</template>
