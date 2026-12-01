import { createClient } from "@aws-amplifygen3/backend-client-js"

// URL と publishable key はビルド時に vite.config.js の define で埋め込まれる。
// publishable key は anon(未ログイン)の権限しか持たないので、ブラウザに出してよい。
let client

export function backend() {
  if (!client) {
    client = createClient(import.meta.env.AMPLIFY_BACKEND_URL, import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY)
  }
  return client
}
