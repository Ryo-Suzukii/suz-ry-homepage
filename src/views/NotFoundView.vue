<template>
  <main class="page">
    <section class="block block--first">
      <h1 class="page-title">{{ $t("title.notFound") }}</h1>
      <p class="note">{{ $t("notFound.body") }}</p>
      <p><RouterLink to="/">{{ $t("notFound.home") }}</RouterLink></p>
    </section>
  </main>
</template>
