<template>
  <aside
    class="classification-container"
    :class="{ 'classification-inline': inline }"
    :style="{ transform: inline ? undefined : `translateY(${translateY}px)` }"
  >
    <div class="classification-heading">
      <span class="classification-kicker">INDEX</span>
      <h2 class="classification-title">文章分类</h2>
    </div>

    <div class="classification-list">
      <button
        type="button"
        class="classification-item classification-all"
        :class="{ active: !currentCategory }"
        :aria-current="!currentCategory ? 'page' : undefined"
        @click="showAllPosts"
      >
        <span class="category-name">全部文章</span>
        <span class="category-count">{{ totalCount }}</span>
      </button>

      <button
        v-for="category in categories"
        :key="category.name"
        type="button"
        class="classification-item"
        :class="{ active: currentCategory === category.name }"
        :aria-current="currentCategory === category.name ? 'page' : undefined"
        @click="navigateToCategory(category.name)"
      >
        <span class="category-name">{{ category.name }}</span>
        <span class="category-count">{{ category.count }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchArticleSummaries, getArticlesState } from '@/api/articles'

interface Category {
  name: string
  count: number
}

withDefaults(defineProps<{
  inline?: boolean
}>(), {
  inline: false
})

const router = useRouter()
const route = useRoute()
const categories = ref<Category[]>([])
const totalCount = ref(0)
const translateY = ref(0)
const lastScrollTop = ref(0)
const currentCategory = computed(() => (route.params.category as string) || '')

let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let rafId: number | null = null

const getCategories = () => {
  const state = getArticlesState()
  const categoryMap: Record<string, number> = {}

  state.summaries.forEach(article => {
    categoryMap[article.category] = (categoryMap[article.category] || 0) + 1
  })

  totalCount.value = state.summaries.length
  categories.value = Object.entries(categoryMap).map(([name, count]) => ({
    name,
    count
  }))
}

const navigateToCategory = (categoryName: string) => {
  router.push({ name: 'ClassificationPage', params: { category: categoryName } })
}

const showAllPosts = () => {
  router.push({ name: 'TextHomePage' })
}

const handleScroll = () => {
  if (rafId !== null) return

  rafId = requestAnimationFrame(() => {
    rafId = null
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop
    const scrollDelta = scrollTop - lastScrollTop.value

    translateY.value = Math.max(Math.min(translateY.value + scrollDelta * 0.08, 7), -7)
    lastScrollTop.value = scrollTop

    if (scrollTimeout) clearTimeout(scrollTimeout)
    scrollTimeout = setTimeout(() => {
      translateY.value = 0
    }, 160)
  })
}

onMounted(async () => {
  await fetchArticleSummaries()
  getCategories()
  lastScrollTop.value = window.pageYOffset || document.documentElement.scrollTop || 0
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  if (rafId !== null) cancelAnimationFrame(rafId)
  if (scrollTimeout) clearTimeout(scrollTimeout)
})
</script>

<style scoped>
.classification-container {
  position: fixed;
  top: 108px;
  right: 24px;
  z-index: 20;
  width: 204px;
  padding: 17px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 22px;
  background: rgba(249, 249, 246, 0.72);
  box-shadow:
    0 22px 58px rgba(28, 38, 62, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(22px) saturate(145%);
  -webkit-backdrop-filter: blur(22px) saturate(145%);
  transition: transform 0.32s var(--ease-out);
}

.classification-heading {
  padding: 3px 5px 14px;
  border-bottom: 1px solid var(--line);
}

.classification-kicker {
  display: block;
  margin-bottom: 5px;
  color: var(--accent);
  font-size: 0.52rem;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.classification-title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 1.55rem;
  font-weight: 500;
  letter-spacing: -0.035em;
  text-align: left;
}

.classification-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 11px;
}

.classification-item {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 11px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--ink-soft);
  font-family: inherit;
  font-size: 0.77rem;
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.38s var(--ease-out),
    background 0.3s ease,
    border-color 0.3s ease,
    color 0.3s ease;
}

.classification-item:hover {
  border-color: rgba(16, 24, 40, 0.07);
  background: rgba(255, 255, 255, 0.56);
  transform: translateX(3px);
}

.classification-item.active {
  border-color: rgba(16, 24, 40, 0.1);
  background: var(--ink);
  color: #fff;
  box-shadow: 0 10px 24px rgba(16, 24, 40, 0.15);
}

.category-name {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-count {
  display: grid;
  min-width: 24px;
  height: 24px;
  place-items: center;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(16, 24, 40, 0.06);
  color: var(--muted);
  font-size: 0.63rem;
  font-weight: 700;
}

.classification-item.active .category-count {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}

.classification-inline {
  position: static;
  width: min(800px, calc(100% - 32px));
  margin: 28px auto 48px;
}

.classification-inline .classification-list {
  flex-direction: row;
  flex-wrap: wrap;
}

.classification-inline .classification-item {
  width: auto;
  flex: 1 1 120px;
  justify-content: center;
}

@media (max-width: 1360px) {
  .classification-container:not(.classification-inline) {
    position: static;
    width: min(900px, calc(100% - 48px));
    margin: 26px auto 70px;
    transform: none !important;
  }

  .classification-list {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .classification-item {
    width: auto;
    flex: 1 1 108px;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .classification-container:not(.classification-inline) {
    width: calc(100% - 32px);
    margin: 16px auto 48px;
    padding: 14px;
    border-radius: 18px;
  }

  .classification-heading {
    padding-bottom: 11px;
  }

  .classification-list {
    gap: 6px;
  }

  .classification-item {
    min-height: 38px;
    flex-basis: calc(50% - 6px);
    padding: 8px 10px;
    font-size: 0.73rem;
  }

  .classification-inline {
    width: calc(100% - 32px);
    margin: 26px auto 42px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .classification-container,
  .classification-item {
    transition: none;
  }
}
</style>