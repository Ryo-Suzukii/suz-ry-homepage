import { createApp } from "vue"

import App from "./App.vue"
import { loadSession } from "./lib/session.js"
import { router } from "./router.js"
import "./style.css"

// Google ログインや確認メールのリンクから戻ってきたとき、クライアントがここでセッションを受け取る。
// どのページで開かれても、最初にクライアントを作ってログイン状態を読む。
loadSession()

createApp(App).use(router).mount("#app")
