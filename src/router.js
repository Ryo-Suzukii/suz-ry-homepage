import { createRouter, createWebHistory } from "vue-router"

import HomeView from "./views/HomeView.vue"

const SITE = "Ryo Suzuki (hayaa)"

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/blog", component: () => import("./views/BlogIndexView.vue"), meta: { title: "ブログ" } },
    { path: "/blog/:slug", component: () => import("./views/BlogPostView.vue") },
    { path: "/admin", component: () => import("./views/AdminView.vue"), meta: { title: "管理" } },
    { path: "/login", component: () => import("./views/LoginView.vue"), meta: { title: "ログイン" } },
    { path: "/account", component: () => import("./views/AccountView.vue"), meta: { title: "アカウント" } },
    { path: "/qr", component: () => import("./views/QrView.vue"), meta: { title: "QR コード" } },
    { path: "/links", component: () => import("./views/LinksView.vue"), meta: { title: "リンク" } },
    { path: "/privacy", component: () => import("./views/PrivacyView.vue"), meta: { title: "プライバシーポリシー" } },
    {
      path: "/reset-password",
      component: () => import("./views/ResetPasswordView.vue"),
      meta: { title: "新しいパスワード" },
    },
    { path: "/:rest(.*)*", component: () => import("./views/NotFoundView.vue"), meta: { title: "見つかりません" } },
  ],
  scrollBehavior(to, from, saved) {
    return saved ?? { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta.title) document.title = `${to.meta.title} | ${SITE}`
  else if (to.path === "/") document.title = SITE
})

export function setTitle(title) {
  document.title = title ? `${title} | ${SITE}` : SITE
}
