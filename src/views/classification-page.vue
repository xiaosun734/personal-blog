<template>
  <div class="classification-page">
    <BackButton />
    <HeaderComponent />

    <main class="content">
      <header class="page-heading">
        <span class="page-kicker">COLLECTION</span>
        <h1 class="page-title">{{ currentCategory || '所有文章' }}</h1>
        <div class="page-meta">
          <span>{{ String(filteredArticles.length).padStart(2, '0') }} ARTICLES</span>
          <span class="meta-line"></span>
          <span>SELECTED BY TOPIC</span>
        </div>
      </header>

      <div v-if="state.loading" class="page-status">正在整理文章…</div>

      <div v-else class="article-list">
        <article
          v-for="(article, index) in filteredArticles"
          :key="article.id"
          class="article-item"
          :style="{ '--item-index': index }"
          role="link"
          tabindex="0"
          @click="navigateToArticle(article.id)"
          @keydown.enter="navigateToArticle(article.id)"
        >
          <span class="article-index">{{ String(index + 1).padStart(2, '0') }}</span>

          <div class="article-copy">
            <div class="article-meta">
              <span class="article-author">{{ article.author }}</span>
              <span class="article-date">{{ formatDate(article.date) }}</span>
              <span class="article-category">{{ article.category }}</span>
            </div>
            <h2 class="article-title">{{ article.title }}</h2>
            <p class="article-desc">{{ article.desc }}</p>
          </div>

          <span class="article-arrow" aria-hidden="true">↗</span>
        </article>

        <div v-if="filteredArticles.length === 0" class="no-articles">
          <span>EMPTY COLLECTION</span>
          <p>该分类下暂无文章</p>
        </div>
      </div>
    </main>

    <ClassificationComponent />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchArticleSummaries, getArticlesState } from '@/api/articles'
import type { ArticleSummary } from '@/api/articles'
import ClassificationComponent from '../components/classification-component.vue'
import BackButton from '../components/back-button.vue'
import HeaderComponent from '../components/header-component.vue'
import { formatDate } from '@/utils/format'

const router = useRouter()
const route = useRoute()

const currentCategory = ref('')
const state = getArticlesState()
const allArticles = computed<ArticleSummary[]>(() => state.summaries)

const filteredArticles = computed(() => {
  if (!currentCategory.value) return allArticles.value
  return allArticles.value.filter(article => article.category === currentCategory.value)
})

const navigateToArticle = (id: number) => {
  router.push(`/article/${id}`)
}

onMounted(async () => {
  await fetchArticleSummaries()
  currentCategory.value = (route.params.category as string) || ''
})

watch(() => route.params.category, (newCategory) => {
  currentCategory.value = (newCategory as string) || ''
})
</script>

<style scoped>
.classification-page {
  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background: transparent;
}

.content {
  width: min(860px, calc(100% - 48px));
  margin: 0 auto;
  padding: 136px 0 90px;
}

.page-heading {
  margin-bottom: 38px;
  animation: heading-in 0.8s var(--ease-out) both;
}

.page-kicker {
  display: block;
  margin-bottom: 12px;
  color: var(--accent);
  font-size: 0.65rem;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.page-title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(3.6rem, 8vw, 6.2rem);
  font-weight: 500;
  letter-spacing: -0.06em;
  line-height: 0.98;
}

.page-meta {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-top: 20px;
  color: var(--muted-light);
  font-size: 0.6rem;
  font-weight: 750;
  letter-spacing: 0.16em;
}

.meta-line {
  width: 48px;
  height: 1px;
  background: var(--line-strong);
}

.page-status {
  display: grid;
  min-height: 260px;
  place-items: center;
  border: 1px dashed rgba(16, 24, 40, 0.14);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.3);
  color: var(--muted);
  font-size: 0.9rem;
}

.article-list {
  display: grid;
  gap: 13px;
}

.article-item {
  position: relative;
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr) 42px;
  align-items: center;
  gap: 20px;
  overflow: hidden;
  padding: 26px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.46);
  box-shadow: 0 16px 44px rgba(30, 42, 68, 0.06);
  cursor: pointer;
  opacity: 0;
  transform: translateY(22px);
  animation: item-in 0.78s var(--ease-out) forwards;
  animation-delay: calc(var(--item-index) * 70ms);
  transition:
    transform 0.55s var(--ease-out),
    border-color 0.4s ease,
    background 0.4s ease,
    box-shadow 0.5s ease;
}

.article-item::after {
  content: '';
  position: absolute;
  top: -80%;
  left: -10%;
  width: 34%;
  height: 260%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent);
  transform: rotate(18deg) translateX(-260%);
  transition: transform 1s var(--ease-out);
  pointer-events: none;
}

.article-item:hover {
  border-color: rgba(53, 87, 245, 0.18);
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 28px 64px rgba(30, 42, 68, 0.11);
  transform: translateY(-4px) translateX(4px);
}

.article-item:hover::after {
  transform: rotate(18deg) translateX(500%);
}

.article-index {
  color: var(--muted-light);
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-weight: 500;
  letter-spacing: -0.05em;
  transition: color 0.3s ease;
}

.article-item:hover .article-index {
  color: var(--accent);
}

.article-copy {
  min-width: 0;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 11px;
}

.article-meta span {
  padding: 5px 9px;
  border: 1px solid rgba(16, 24, 40, 0.07);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.38);
  color: var(--muted);
  font-size: 0.61rem;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.article-category {
  color: var(--accent) !important;
  border-color: rgba(53, 87, 245, 0.12) !important;
  background: rgba(53, 87, 245, 0.055) !important;
}

.article-title {
  margin: 0 0 9px;
  color: var(--ink);
  font-size: 1.24rem;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.4;
  transition: color 0.3s ease;
}

.article-desc {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.65;
}

.article-arrow {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--ink-soft);
  transition:
    transform 0.45s var(--ease-out),
    color 0.3s ease,
    background 0.3s ease;
}

.article-item:hover .article-arrow {
  background: var(--ink);
  color: #fff;
  transform: rotate(45deg);
}

.no-articles {
  display: grid;
  min-height: 260px;
  place-items: center;
  align-content: center;
  gap: 10px;
  border: 1px dashed rgba(16, 24, 40, 0.14);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.3);
  text-align: center;
}

.no-articles span {
  color: var(--muted-light);
  font-size: 0.6rem;
  font-weight: 750;
  letter-spacing: 0.18em;
}

.no-articles p {
  margin: 0;
  color: var(--muted);
  font-size: 0.92rem;
}

@keyframes heading-in {
  from { opacity: 0; transform: translateY(18px); filter: blur(8px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}

@keyframes item-in {
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .page-heading,
  .article-item {
    opacity: 1;
    transform: none;
    filter: none;
    animation: none;
  }

  .article-item {
    transition: none;
  }
}

@media (max-width: 768px) {
  .content {
    width: calc(100% - 32px);
    padding: 100px 0 54px;
  }

  .page-heading {
    margin-bottom: 28px;
  }

  .page-title {
    font-size: clamp(3rem, 15vw, 4.6rem);
  }

  .page-meta {
    margin-top: 15px;
    font-size: 0.54rem;
  }

  .meta-line {
    width: 30px;
  }

  .article-item {
    grid-template-columns: 38px minmax(0, 1fr) 32px;
    gap: 12px;
    padding: 19px 15px;
    border-radius: 18px;
  }

  .article-index {
    font-size: 1.15rem;
  }

  .article-meta {
    gap: 5px;
    margin-bottom: 9px;
  }

  .article-meta span {
    padding: 4px 7px;
    font-size: 0.54rem;
  }

  .article-title {
    font-size: 1.04rem;
  }

  .article-desc {
    display: -webkit-box;
    overflow: hidden;
    font-size: 0.81rem;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .article-arrow {
    width: 31px;
    height: 31px;
    font-size: 0.82rem;
  }
}
</style>