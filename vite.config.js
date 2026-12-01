import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vite"

// AMPLIFY_BACKEND_URL と AMPLIFY_BACKEND_PUBLISHABLE_KEY は、
// `aws amplifygen3 local run` と Amplify のビルドが環境変数で渡す。ブラウザのコードに埋め込む。
export default defineConfig({
  plugins: [vue()],
  server: { host: true },
  base: "/",
  define: {
    "import.meta.env.AMPLIFY_BACKEND_URL": JSON.stringify(process.env.AMPLIFY_BACKEND_URL ?? ""),
    "import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY": JSON.stringify(process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ""),
  },
})
