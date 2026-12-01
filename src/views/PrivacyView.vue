<script setup>
import { links } from "../data/profile.js"
</script>

<template>
  <main class="page">
    <article class="block block--first">
      <p class="crumb"><RouterLink to="/">Ryo Suzuki</RouterLink></p>
      <h1 class="page-title">プライバシーポリシー</h1>

      <div class="prose">
        <p>このサイト(www.hayaa.jp)で、アカウントを作った人について扱う情報と、その使い道をまとめます。</p>

        <h2>扱う情報</h2>
        <ul>
          <li>メールアドレスと表示名。メールで登録したときは入力したもの、Google でログインしたときは Google アカウントのもの</li>
          <li>Google でログインしたときに Google から受け取る、アカウントの識別子とプロフィール画像の URL</li>
          <li>書いたコメントと、ハートを付けた記事</li>
          <li>ログインを保つための情報。ブラウザの localStorage に保存します</li>
        </ul>

        <h2>使い道</h2>
        <ul>
          <li>ログインと、本人の確認</li>
          <li>コメントに表示名を出すこと。コメントと表示名は、誰でも見られます</li>
          <li>ハートの数を出すこと。誰がハートを付けたかは表示しません</li>
          <li>登録の確認とパスワードの再設定のメールを送ること</li>
        </ul>
        <p>広告や分析のために使うことはなく、第三者に渡すこともありません。</p>

        <h2>保存する場所</h2>
        <p>情報は AWS Amplify(アジアパシフィック(東京)リージョン)のデータベースに保存します。</p>

        <h2>削除</h2>
        <p>
          コメントは、書いた本人がいつでも削除できます。アカウントとそれにひもづく情報の削除を希望するときは、下の連絡先から知らせてください。
        </p>

        <h2>連絡先</h2>
        <ul>
          <li v-for="link in links" :key="link.name">
            <a :href="link.url" rel="noopener">{{ link.name }}({{ link.id }})</a>
          </li>
        </ul>
      </div>
    </article>
  </main>
</template>
