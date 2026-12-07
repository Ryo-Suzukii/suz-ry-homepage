import { createApp } from "vue"

import App from "./App.vue"
import { i18n } from "./i18n.js"
import { loadSession } from "./lib/session.js"
import { router } from "./router.js"
import "./style.css"

// Google ログインや確認メールのリンクから戻ってきたとき、クライアントがここでセッションを受け取る。
// どのページで開かれても、最初にクライアントを作ってログイン状態を読む。
loadSession()

createApp(App).use(i18n).use(router).mount("#app")
