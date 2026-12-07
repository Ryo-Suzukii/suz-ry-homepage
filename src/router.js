import { createRouter, createWebHistory } from "vue-router"

import { t } from "./i18n.js"
import HomeView from "./views/HomeView.vue"

const SITE = "Ryo Suzuki (hayaa)"

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/blog", component: () => import("./views/BlogIndexView.vue"), meta: { title: "title.blog" } },
    { path: "/blog/:slug", component: () => import("./views/BlogPostView.vue") },
    { path: "/admin", component: () => import("./views/AdminView.vue"), meta: { title: "title.admin" } },
    { path: "/login", component: () => import("./views/LoginView.vue"), meta: { title: "title.login" } },
    { path: "/account", component: () => import("./views/AccountView.vue"), meta: { title: "title.account" } },
    { path: "/qr", component: () => import("./views/QrView.vue"), meta: { title: "title.qr" } },
    { path: "/links", component: () => import("./views/LinksView.vue"), meta: { title: "title.links" } },
    { path: "/privacy", component: () => import("./views/PrivacyView.vue"), meta: { title: "title.privacy" } },
    {
      path: "/reset-password",
      component: () => import("./views/ResetPasswordView.vue"),
      meta: { title: "title.resetPassword" },
    },
    { path: "/:rest(.*)*", component: () => import("./views/NotFoundView.vue"), meta: { title: "title.notFound" } },
  ],
  scrollBehavior(to, from, saved) {
    return saved ?? { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta.title) document.title = `${t(to.meta.title)} | ${SITE}`
  else if (to.path === "/") document.title = SITE
})

export function setTitle(title) {
  document.title = title ? `${title} | ${SITE}` : SITE
}
