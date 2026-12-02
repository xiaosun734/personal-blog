<template>
  <div class="text-homepage">
    <BackButton />
    <HeaderComponent />

    <main class="content">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">THE JOURNAL / ALL NOTES</span>
          <h1>
            <span class="title-line">写作，是另一种</span>
            <em>思考方式。</em>
          </h1>
          <p>这里记录前端、后端、生活思考与成长路线。把经验写成可以回看的路标，也把未完成的问题留在这里。</p>
        </div>

        <div class="hero-index" aria-hidden="true">
          <span class="index-number">{{ String(articleList.length).padStart(2, '0') }}</span>
          <span class="index-label">ARTICLES<br />ARCHIVED</span>
          <span class="index-orbit"></span>
        </div>
      </section>

      <section class="articles">
        <div class="article-heading">
          <div>
            <span class="eyebrow">ARCHIVE</span>
            <h2>全部文章</h2>
          </div>
          <span class="archive-count">
            {{ String(articleList.length).padStart(2, '0') }} ENTRIES
          </span>
        </div>

        <div v-if="state.loading" class="status-msg">
          <span class="status-dot"></span>
          正在整理内容…
        </div>
        <div v-else-if="state.error" class="status-msg error">
          <p>加载失败：{{ state.error }}</p>
          <button class="retry-btn" @click="retry">重新加载</button>
        </div>
        <ul v-else-if="articleList.length > 0" class="article-list">
          <li
            v-for="(item, index) in articleList"
            :key="item.id"
            class="article-item"
            :style="{ '--item-index': index }"
          >
            <router-link :to="{ name: 'TextRead', params: { id: item.id } }">
              <span class="article-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <div class="article-copy">
                <h3>{{ item.title }}</h3>
                <p>{{ item.desc }}</p>
                <span class="meta">{{ formatDate(item.date) }} · {{ item.category }}</span>
              </div>
              <span class="article-arrow" aria-hidden="true">↗</span>
            </router-link>
          </li>
        </ul>
        <div v-else class="status-msg">暂无文章</div>
      </section>
    </main>

    <ClassificationComponent />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import HeaderComponent from '../components/header-component.vue'
import ClassificationComponent from '../components/classification-component.vue'
import BackButton from '../components/back-button.vue'
import { fetchArticleSummaries, getArticlesState } from '@/api/articles'
import type { ArticleSummary } from '@/api/articles'
import { formatDate } from '@/utils/format'

const state = getArticlesState()
const articleList = computed<ArticleSummary[]>(() => {
  if (!state.fetched) return []
  return [...state.summaries].sort((a, b) => b.id - a.id)
})

const retry = () => {
  fetchArticleSummaries()
}

onMounted(() => {
  fetchArticleSummaries()
})
</script>

<style scoped>
.text-homepage {
  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background: transparent;
}

.content {
  width: min(900px, calc(100% - 48px));
  margin: 0 auto;
  padding: 136px 0 90px;
}

.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210px;
  gap: 36px;
  overflow: hidden;
  margin-bottom: 68px;
  padding: clamp(34px, 5vw, 58px);
  border: 1px solid rgba(255, 255, 255, 0.84);
  border-radius: 30px;
  background:
    radial-gradient(circle at 82% 18%, rgba(140, 166, 255, 0.2), transparent 30%),
    rgba(255, 255, 255, 0.53);
  box-shadow: var(--shadow-soft), inset 0 1px 0 rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(22px) saturate(135%);
  -webkit-backdrop-filter: blur(22px) saturate(135%);
}

.hero::before {
  content: '';
  position: absolute;
  right: -74px;
  bottom: -105px;
  width: 330px;
  height: 330px;
  border: 1px solid rgba(53, 87, 245, 0.13);
  border-radius: 50%;
  box-shadow:
    0 0 0 42px rgba(53, 87, 245, 0.035),
    0 0 0 88px rgba(34, 184, 167, 0.028);
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 1;
}

.eyebrow {
  display: block;
  margin-bottom: 16px;
  color: var(--accent);
  font-size: 0.65rem;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.hero h1 {
  max-width: 620px;
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(3rem, 6vw, 5.15rem);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 1.03;
}

.hero h1 .title-line {
  display: block;
  white-space: nowrap;
}

.hero h1 em {
  display: block;
  background: linear-gradient(100deg, #3155ef, #7761ff 54%, #18aa9b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-style: normal;
}

.hero p {
  max-width: 550px;
  margin: 27px 0 0;
  color: var(--muted);
  font-size: 0.96rem;
  line-height: 1.85;
}

.hero-index {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 190px;
  text-align: right;
}

.index-number {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 5.5rem;
  font-weight: 500;
  letter-spacing: -0.07em;
  line-height: 0.9;
}

.index-label {
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.58rem;
  font-weight: 750;
  letter-spacing: 0.18em;
  line-height: 1.7;
}

.index-orbit {
  position: absolute;
  top: 50%;
  right: -18px;
  width: 154px;
  height: 154px;
  border: 1px dashed rgba(16, 24, 40, 0.18);
  border-radius: 50%;
  transform: translateY(-50%);
  animation: index-spin 28s linear infinite;
}

.index-orbit::after {
  content: '';
  position: absolute;
  top: 14px;
  left: 21px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 24px rgba(34, 184, 167, 0.68);
}

.article-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
}

.article-heading .eyebrow {
  margin-bottom: 8px;
}

.article-heading h2 {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 4vw, 3.6rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.archive-count {
  padding-bottom: 6px;
  color: var(--muted-light);
  font-size: 0.61rem;
  font-weight: 750;
  letter-spacing: 0.16em;
}

.status-msg {
  display: grid;
  min-height: 220px;
  place-items: center;
  border: 1px dashed rgba(16, 24, 40, 0.14);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.32);
  color: var(--muted);
  font-size: 0.92rem;
  text-align: center;
}

.status-dot {
  width: 7px;
  height: 7px;
  margin-bottom: 8px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 6px rgba(53, 87, 245, 0.1);
  animation: status-pulse 1.4s ease-in-out infinite;
}

.status-msg.error {
  color: #b42318;
}

.status-msg p {
  margin: 0 0 12px;
}

.retry-btn {
  padding: 10px 20px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.35s var(--ease-out),
    box-shadow 0.35s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(16, 24, 40, 0.18);
}

.article-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.article-item {
  opacity: 0;
  transform: translateY(20px);
  animation: archive-in 0.78s var(--ease-out) forwards;
  animation-delay: calc(var(--item-index) * 65ms);
}

.article-item a {
  position: relative;
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 42px;
  align-items: center;
  gap: 18px;
  overflow: hidden;
  padding: 23px 24px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 21px;
  background: rgba(255, 255, 255, 0.48);
  color: inherit;
  text-decoration: none;
  box-shadow: 0 12px 38px rgba(30, 42, 68, 0.055);
  transition:
    transform 0.55s var(--ease-out),
    border-color 0.4s ease,
    background 0.4s ease,
    box-shadow 0.5s ease;
}

.article-item a::before {
  content: '';
  position: absolute;
  top: -120%;
  left: -14%;
  width: 42%;
  height: 340%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent);
  transform: rotate(19deg) translateX(-250%);
  transition: transform 0.95s var(--ease-out);
  pointer-events: none;
}

.article-item a:hover {
  border-color: rgba(53, 87, 245, 0.17);
  background: rgba(255, 255, 255, 0.76);
  box-shadow: 0 22px 56px rgba(30, 42, 68, 0.1);
  transform: translateX(7px);
}

.article-item a:hover::before {
  transform: rotate(19deg) translateX(430%);
}

.article-index {
  color: var(--muted-light);
  font-family: var(--font-display);
  font-size: 1.65rem;
  font-weight: 500;
  letter-spacing: -0.045em;
}

.article-copy {
  min-width: 0;
}

.article-item h3 {
  margin: 0 0 8px;
  color: var(--ink);
  font-size: 1.12rem;
  font-weight: 650;
  letter-spacing: -0.018em;
  line-height: 1.4;
  transition: color 0.3s ease;
}

.article-item p {
  display: -webkit-box;
  overflow: hidden;
  margin: 0 0 10px;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.55;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.meta {
  color: var(--muted-light);
  font-size: 0.69rem;
  font-weight: 600;
  letter-spacing: 0.04em;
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

.article-item a:hover .article-index {
  color: var(--accent);
}

.article-item a:hover .article-arrow {
  background: var(--ink);
  color: #fff;
  transform: rotate(45deg);
}

@keyframes archive-in {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes index-spin {
  to { transform: translateY(-50%) rotate(360deg); }
}

@keyframes status-pulse {
  0%, 100% { transform: scale(0.9); opacity: 0.7; }
  50% { transform: scale(1.12); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .article-item {
    opacity: 1;
    transform: none;
    animation: none;
  }

  .index-orbit,
  .status-dot {
    animation: none;
  }

  .article-item a,
  .article-arrow {
    transition: none;
  }
}

@media (max-width: 768px) {
  .content {
    width: calc(100% - 32px);
    padding: 98px 0 62px;
  }

  .hero {
    grid-template-columns: 1fr;
    gap: 25px;
    margin-bottom: 48px;
    padding: 28px 24px;
    border-radius: 24px;
  }

  .hero h1 {
    font-size: clamp(2.15rem, 10.5vw, 3.55rem);
    letter-spacing: -0.035em;
    overflow-wrap: anywhere;
  }

  .hero h1 .title-line {
    white-space: normal;
  }

  .hero p {
    margin-top: 21px;
    font-size: 0.9rem;
  }

  .hero-index {
    display: block;
    min-height: auto;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    text-align: left;
  }

  .index-number {
    font-size: 3.5rem;
  }

  .index-label {
    display: inline-block;
    margin: 0 0 0 14px;
  }

  .index-orbit {
    top: 11px;
    right: 5px;
    width: 88px;
    height: 88px;
  }

  .article-heading {
    align-items: flex-end;
  }

  .archive-count {
    display: none;
  }

  .article-item a {
    grid-template-columns: 42px minmax(0, 1fr) 34px;
    gap: 12px;
    padding: 19px 16px;
    border-radius: 18px;
  }

  .article-index {
    font-size: 1.2rem;
  }

  .article-item h3 {
    font-size: 1.02rem;
  }

  .article-item p {
    font-size: 0.82rem;
    -webkit-line-clamp: 2;
  }

  .article-arrow {
    width: 32px;
    height: 32px;
    font-size: 0.85rem;
  }
}
</style>