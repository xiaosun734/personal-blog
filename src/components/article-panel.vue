<template>
  <main class="content">
    <article class="article">
      <header class="article-header">
        <span class="article-kicker">JOURNAL ENTRY · {{ article.category }}</span>
        <h1 class="article-title">{{ article.title }}</h1>
        <div class="article-meta">
          <span class="author">作者：{{ article.author }}</span>
          <span class="date">发布日期：{{ formatDate(article.date) }}</span>
          <span class="category">分类：{{ article.category }}</span>
        </div>
      </header>

      <div ref="contentEl" class="article-content" v-html="article.content"></div>

      <footer class="article-footer">
        <div class="tags">
          <span class="tag">Vue 3</span>
          <span class="tag">组合式 API</span>
          <span class="tag">前端开发</span>
        </div>
        <div class="share">
          <span>分享到：</span>
          <a href="#" class="share-link">微信</a>
          <a href="#" class="share-link">微博</a>
          <a href="#" class="share-link">Twitter</a>
        </div>
      </footer>
    </article>
  </main>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import type { Article } from '@/types/article'
import { formatDate } from '@/utils/format'

const props = defineProps<{
  article: Article
}>()

const contentEl = ref<HTMLElement | null>(null)

// 正文是 v-html 注入的，marked 只在 <code> 上标了 language-xxx 类，
// CSS 选择器拿不到这个类名，这里把语言名提升到 <pre data-lang> 供角标使用
function markCodeLanguage() {
  const root = contentEl.value
  if (!root) return
  root.querySelectorAll<HTMLElement>('pre > code').forEach((code) => {
    const pre = code.parentElement
    const lang = /language-([\w-]+)/.exec(code.className)?.[1]
    if (pre && lang) pre.dataset.lang = lang
  })
}

onMounted(markCodeLanguage)

// 路由切换文章时 v-html 会重新渲染，需要重新标记
watch(() => props.article, async () => {
  await nextTick()
  markCodeLanguage()
})
</script>

<style scoped>
.content {
  width: min(880px, calc(100% - 48px));
  margin: 0 auto;
  padding: 128px 0 76px;
}

.article {
  position: relative;
  overflow: hidden;
  margin-bottom: 40px;
  padding: clamp(30px, 5vw, 62px);
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 30px;
  background:
    radial-gradient(circle at 92% 0%, rgba(142, 165, 255, 0.12), transparent 28%),
    rgba(255, 255, 255, 0.72);
  box-shadow:
    0 34px 90px rgba(28, 38, 62, 0.11),
    inset 0 1px 0 rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
}

.article::before {
  content: '';
  position: absolute;
  top: 0;
  right: 10%;
  left: 10%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(53, 87, 245, 0.45), transparent);
}

.article-header {
  position: relative;
  margin-bottom: 40px;
  padding-bottom: 29px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  animation: article-heading-in 0.9s var(--ease-out) both;
}

.article-kicker {
  display: block;
  margin-bottom: 16px;
  color: var(--accent);
  font-size: 0.61rem;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.article-title {
  margin: 0 0 22px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 6vw, 5rem);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 1.02;
}

.article-title::after {
  content: '';
  display: block;
  width: 74px;
  height: 2px;
  margin-top: 24px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent), var(--mint));
  transform-origin: left;
  animation: title-line-in 1s var(--ease-out) 0.24s both;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--muted);
  font-size: 0.7rem;
}

.article-meta span {
  padding: 6px 10px;
  border: 1px solid rgba(16, 24, 40, 0.07);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.4);
  font-weight: 600;
}

.article-content {
  color: #3d4a5f;
  font-size: 1rem;
  line-height: 1.92;
  overflow-wrap: break-word;
  text-align: left;
  word-break: break-word;
  animation: article-content-in 1s var(--ease-out) 0.1s both;
}

.article-content > p:first-of-type::first-letter {
  float: left;
  margin: 0.08em 0.12em 0 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 4.4em;
  font-weight: 500;
  line-height: 0.78;
}

.article-content :deep(h1) {
  margin: 10px 0 30px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.2;
}

.article-content :deep(h2) {
  margin: 52px 0 20px;
  padding-left: 17px;
  border-left: 3px solid var(--accent);
  color: var(--ink);
  font-size: 1.5rem;
  font-weight: 680;
  letter-spacing: -0.025em;
  line-height: 1.42;
}

.article-content :deep(h3) {
  margin: 38px 0 16px;
  color: var(--ink);
  font-size: 1.22rem;
  font-weight: 680;
  letter-spacing: -0.015em;
  line-height: 1.5;
}

.article-content :deep(h4) {
  margin: 30px 0 14px;
  color: var(--accent);
  font-size: 1.07rem;
  font-weight: 650;
  line-height: 1.5;
}

.article-content :deep(h5) {
  margin: 28px 0 12px;
  padding: 4px 0 4px 13px;
  border-left: 2px solid #d3dcf7;
  color: var(--ink-soft);
  font-size: 1rem;
  font-weight: 650;
}

.article-content :deep(h6) {
  margin: 24px 0 10px;
  color: var(--muted);
  font-size: 0.94rem;
  font-weight: 650;
}

.article-content :deep(p) {
  margin: 0 0 20px;
}

.article-content :deep(strong) {
  color: var(--ink);
  font-weight: 680;
}

.article-content :deep(em) {
  color: var(--accent);
  font-style: normal;
}

.article-content :deep(a) {
  color: var(--accent);
  text-decoration-color: rgba(53, 87, 245, 0.3);
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
  transition:
    color 0.25s ease,
    text-decoration-color 0.25s ease;
}

.article-content :deep(a:hover) {
  color: #203fd1;
  text-decoration-color: currentColor;
}

.article-content :deep(hr) {
  height: 1px;
  margin: 44px 0;
  border: 0;
  background: linear-gradient(90deg, transparent, var(--line-strong) 18%, var(--line-strong) 82%, transparent);
}

.article-content :deep(ul),
.article-content :deep(ol) {
  margin: 0 0 22px;
  padding-left: 25px;
}

.article-content :deep(li) {
  margin-bottom: 9px;
  padding-left: 3px;
}

.article-content :deep(li::marker) {
  color: var(--accent);
  font-weight: 700;
}

.article-content :deep(li > ul),
.article-content :deep(li > ol) {
  margin: 9px 0 0;
}

.article-content :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 30px auto;
  border-radius: 18px;
  box-shadow: 0 22px 55px rgba(28, 38, 62, 0.12);
}

.article-content :deep(blockquote) {
  position: relative;
  margin: 30px 0;
  padding: 20px 24px;
  border: 1px solid rgba(53, 87, 245, 0.1);
  border-left: 3px solid var(--accent);
  border-radius: 0 18px 18px 0;
  background: rgba(53, 87, 245, 0.045);
  color: var(--ink-soft);
  font-family: var(--font-display);
  font-size: 1.18rem;
  line-height: 1.7;
}

.article-content :deep(blockquote p:last-child) {
  margin-bottom: 0;
}

.article-content :deep(table) {
  width: 100%;
  margin: 0 0 24px;
  border-collapse: separate;
  border-spacing: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  font-size: 0.9rem;
}

.article-content :deep(th),
.article-content :deep(td) {
  padding: 11px 14px;
  border-right: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  text-align: left;
}

.article-content :deep(th:last-child),
.article-content :deep(td:last-child) {
  border-right: 0;
}

.article-content :deep(tr:last-child td) {
  border-bottom: 0;
}

.article-content :deep(th) {
  background: rgba(53, 87, 245, 0.055);
  color: var(--ink);
  font-weight: 650;
}

.article-content :deep(tbody tr:nth-child(even) td) {
  background: rgba(255, 255, 255, 0.32);
}

.article-content :deep(code) {
  padding: 2px 6px;
  border: 1px solid rgba(53, 87, 245, 0.1);
  border-radius: 6px;
  background: rgba(53, 87, 245, 0.065);
  color: #2649d8;
  font-family: "Cascadia Code", "SFMono-Regular", Consolas, monospace;
  font-size: 0.86em;
}

.article-content :deep(pre) {
  position: relative;
  margin: 0 0 24px;
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 17px;
  background: #111827;
  box-shadow: 0 22px 48px rgba(17, 24, 39, 0.22);
}

.article-content :deep(pre code) {
  display: block;
  overflow-x: auto;
  padding: 23px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #dce6f4;
  font-family: "Cascadia Code", "SFMono-Regular", Consolas, monospace;
  font-size: 0.84rem;
  line-height: 1.68;
  white-space: pre;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
}

.article-content :deep(pre code::-webkit-scrollbar) {
  height: 8px;
}

.article-content :deep(pre code::-webkit-scrollbar-track) {
  background: transparent;
}

.article-content :deep(pre code::-webkit-scrollbar-thumb) {
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.18);
}

.article-content :deep(pre[data-lang])::before {
  content: attr(data-lang);
  position: absolute;
  top: 11px;
  right: 13px;
  padding: 3px 9px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.055);
  color: #8fa4c2;
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  pointer-events: none;
}

.article-content :deep(.photo-gallery) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 420px));
  justify-content: center;
  gap: 20px;
  margin: 36px 0;
}

.article-content :deep(.photo-item) {
  padding: 13px;
  border: 1px solid var(--line);
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.38);
  box-shadow: 0 14px 38px rgba(28, 38, 62, 0.07);
  transition:
    transform 0.5s var(--ease-out),
    box-shadow 0.45s ease;
}

.article-content :deep(.photo-item:hover) {
  transform: translateY(-5px);
  box-shadow: 0 24px 54px rgba(28, 38, 62, 0.12);
}

.article-content :deep(.photo-caption) {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.5;
  text-align: center;
}

.article-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  margin-top: 44px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 7px 11px;
  border: 1px solid rgba(53, 87, 245, 0.1);
  border-radius: 999px;
  background: rgba(53, 87, 245, 0.05);
  color: var(--accent);
  font-size: 0.68rem;
  font-weight: 650;
}

.share {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--muted);
  font-size: 0.72rem;
}

.share-link {
  color: var(--ink-soft);
  text-decoration: none;
  transition: color 0.25s ease;
}

.share-link:hover {
  color: var(--accent);
}

@keyframes article-heading-in {
  from { opacity: 0; transform: translateY(18px); filter: blur(7px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}

@keyframes title-line-in {
  from { transform: scaleX(0); opacity: 0; }
  to { transform: scaleX(1); opacity: 1; }
}

@keyframes article-content-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .article-header,
  .article-content,
  .article-title::after {
    opacity: 1;
    transform: none;
    filter: none;
    animation: none;
  }

  .article-content :deep(.photo-item) {
    transition: none;
  }
}

@media (max-width: 768px) {
  .content {
    width: calc(100% - 28px);
    padding: 88px 0 48px;
  }

  .article {
    padding: 28px 21px;
    border-radius: 22px;
  }

  .article-header {
    margin-bottom: 30px;
    padding-bottom: 24px;
  }

  .article-kicker {
    margin-bottom: 12px;
    font-size: 0.54rem;
  }

  .article-title {
    margin-bottom: 18px;
    font-size: clamp(2.25rem, 12vw, 3.25rem);
  }

  .article-title::after {
    margin-top: 19px;
  }

  .article-meta {
    gap: 6px;
  }

  .article-meta span {
    padding: 5px 8px;
    font-size: 0.62rem;
  }

  .article-content {
    font-size: 0.94rem;
    line-height: 1.82;
  }

  .article-content > p:first-of-type::first-letter {
    font-size: 3.6em;
  }

  .article-content :deep(h1) {
    font-size: 1.85rem;
  }

  .article-content :deep(h2) {
    margin-top: 40px;
    padding-left: 12px;
    font-size: 1.28rem;
  }

  .article-content :deep(h3) {
    font-size: 1.13rem;
  }

  .article-content :deep(blockquote) {
    padding: 16px 17px;
    font-size: 1.05rem;
  }

  .article-content :deep(pre code) {
    padding: 18px;
    font-size: 0.76rem;
  }

  .article-content :deep(pre[data-lang])::before {
    top: 9px;
    right: 9px;
    font-size: 0.58rem;
  }

  .article-footer {
    flex-direction: column;
    align-items: flex-start;
    margin-top: 34px;
  }
}
</style>
