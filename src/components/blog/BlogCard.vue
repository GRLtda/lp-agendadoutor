<script setup>
import { ArrowUpRight } from "lucide-vue-next";
import { blogQuery } from "@/blog/data";
defineProps({
  post: { type: Object, required: true },
  featured: Boolean,
  position: { type: Number, default: 0 },
  // Nível do título na página: h2 na lista, h3 dentro de uma seção com h2.
  heading: { type: String, default: "h2" },
  event: { type: String, default: "blog_card_click" },
});
const formatDate = (value) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(value));
</script>
<template>
  <article class="ad-blog-card" :class="{ featured }">
    <a
      :href="`/blog/${post.slug}`"
      class="ad-blog-card-image"
      :data-track-event="event"
      :data-track-label="post.title"
      :data-track-slug="post.slug"
      :data-track-position="position"
      tabindex="-1"
      aria-hidden="true"
      ><img
        v-if="post.coverUrl"
        :src="post.coverUrl"
        alt=""
        :loading="featured ? 'eager' : 'lazy'"
        width="900"
        height="560"
    /></a>
    <div class="ad-blog-card-copy">
      <a
        class="ad-blog-category"
        :href="blogQuery({ category: post.category })"
        data-track-event="blog_category_click"
        :data-track-label="post.category"
        >{{ post.category }}</a
      >
      <component :is="heading" class="ad-blog-card-title">
        <a
          :href="`/blog/${post.slug}`"
          :data-track-event="event"
          :data-track-label="post.title"
          :data-track-slug="post.slug"
          :data-track-position="position"
          >{{ post.title }}</a
        >
      </component>
      <p>{{ post.excerpt }}</p>
      <div class="ad-blog-meta">
        <span>{{ post.author?.name }}</span
        ><span aria-hidden="true">·</span
        ><time :datetime="post.publishedAt">{{
          formatDate(post.publishedAt)
        }}</time>
      </div>
      <a
        class="ad-blog-read"
        :href="`/blog/${post.slug}`"
        :aria-label="`Ler artigo: ${post.title}`"
        :data-track-event="event"
        :data-track-label="post.title"
        :data-track-slug="post.slug"
        :data-track-position="position"
        >Ler artigo <ArrowUpRight :size="17"
      /></a>
    </div>
  </article>
</template>
