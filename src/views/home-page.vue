<template>
  <div ref="rootEl" class="home-page">
    <HeaderComponent />

    <main class="sections">
      <section
        class="section hero observe-section"
        data-section-id="hero"
        :class="sectionStates.hero"
      >
        <div class="hero-aura" aria-hidden="true">
          <span class="hero-orbit hero-orbit--one"></span>
          <span class="hero-orbit hero-orbit--two"></span>
          <span class="hero-spark hero-spark--one"></span>
          <span class="hero-spark hero-spark--two"></span>
        </div>

        <div class="container hero-content">
          <span class="hero-kicker fade-item" style="--delay: 0.02s;">
            <i></i>
            ENGINEERING · DESIGN · NOTES
          </span>

          <h2
            class="hero-title fade-item"
            style="--delay: 0.08s;"
            @pointermove="handleTitlePointer"
            @pointerleave="resetTitlePointer"
          >
            <span class="hero-title-copy">在代码与想象<span class="title-accent">之间</span></span>
            <span class="hero-title-glint" aria-hidden="true"></span>
          </h2>

          <p class="hero-subtitle fade-item" style="--delay: 0.16s;">
            记录工程实践、设计观察与持续生长的思考。<br />
            在复杂的世界里，留下清晰而诚实的注脚。
          </p>

          <button class="cta-button fade-item" style="--delay: 0.24s;" @click="goTextHomepage">
            <span>开始阅读</span>
            <span class="cta-arrow">↗</span>
          </button>

          <div class="hero-foot fade-item" style="--delay: 0.34s;">
            <span>SCROLL TO EXPLORE</span>
            <span class="scroll-line"></span>
            <span>2026 / PERSONAL JOURNAL</span>
          </div>
        </div>
      </section>

      <section
        class="section latest-posts observe-section"
        data-section-id="latest"
        :class="sectionStates.latest"
      >
        <div class="container">
          <div class="section-heading fade-item" style="--delay: 0.02s;">
            <div>
              <span class="section-kicker">SELECTED NOTES</span>
              <h3 class="section-title">最新文章</h3>
            </div>
            <router-link to="/text-homepage" class="section-link">
              查看全部
              <span>↗</span>
            </router-link>
          </div>

          <div v-if="state.loading" class="posts-status fade-item" style="--delay: 0.1s;">
            正在整理最新内容…
          </div>
          <div v-else-if="state.error" class="posts-status fade-item" style="--delay: 0.1s;">
            文章暂时未能加载，请稍后再试。
          </div>
          <div v-else-if="posts.length === 0" class="posts-status fade-item" style="--delay: 0.1s;">
            新的文字正在路上。
          </div>

          <div v-else class="posts-grid">
            <article
              v-for="(item, index) in posts"
              :key="item.id"
              class="post-card fade-item"
              :style="{ '--delay': `${0.12 + index * 0.09}s`, '--card-accent': cardAccents[index % cardAccents.length] }"
              role="link"
              tabindex="0"
              @click="goToArticle(item.id)"
              @keydown.enter="goToArticle(item.id)"
              @mousemove="handleCardPointer"
              @mouseleave="resetCardPointer"
            >
              <span class="post-card-glow" aria-hidden="true"></span>

              <div class="post-image">
                <span class="post-number">{{ String(index + 1).padStart(2, '0') }}</span>
                <span class="post-category">{{ item.category }}</span>
                <span class="post-monogram">{{ item.title.slice(0, 1) }}</span>
              </div>

              <div class="post-copy">
                <h4>{{ item.title }}</h4>
                <p>{{ item.desc }}</p>
                <div class="post-footer">
                  <span>阅读文章</span>
                  <span class="post-arrow">↗</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section
        class="section about observe-section"
        data-section-id="about"
        :class="sectionStates.about"
      >
        <div class="container">
          <div class="section-heading section-heading--center fade-item" style="--delay: 0.02s;">
            <div>
              <span class="section-kicker">ABOUT THE AUTHOR</span>
              <h3 class="section-title">关于我</h3>
            </div>
          </div>

          <div class="about-content">
            <div class="about-portrait fade-item" style="--delay: 0.12s;">
              <span class="portrait-glow" aria-hidden="true"></span>
              <div class="about-image">
                <img
                  src="https://cdn.imgos.cn/vip/2026/04/13/69dc4e3878df1.jpg"
                  alt="关于我"
                  class="about-image-img"
                />
              </div>
              <span class="portrait-label">OPEN TO IDEAS</span>
            </div>

            <div class="about-text fade-item" style="--delay: 0.2s;">
              <span class="about-quote" aria-hidden="true">“</span>
              <p class="about-lead">我是一名热爱技术的开发者，希望通过这个博客分享学习心得、项目经验和技术见解。</p>
              <p>这里会记录编程、设计和数字生活里的观察与思考。持续构建，也持续提问；把每一次尝试，变成下一次出发的起点。</p>
              <div class="about-tags" aria-label="关注方向">
                <span>Engineering</span>
                <span>Design</span>
                <span>Writing</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import HeaderComponent from '../components/header-component.vue'
import { fetchArticleSummaries, getArticlesState } from '@/api/articles'
import type { ArticleSummary } from '@/api/articles'
import { useSectionSnap } from '@/composables/useSectionSnap'

const router = useRouter()
const rootEl = ref<HTMLElement | null>(null)
const state = getArticlesState()

const { sectionStates } = useSectionSnap(rootEl, ['hero', 'latest', 'about'], 4)

const isMobile = ref(false)
const MOBILE_BREAKPOINT = 768
const cardAccents = ['#b8c7ff', '#b7e9de', '#ffd0c3']
let mobileScrollRaf: number | null = null

// 移动端首页在“关于我”区块顶部结束，避免继续下滑后内容被隐藏。
const clampMobileHomeScroll = () => {
  mobileScrollRaf = null
  if (!isMobile.value || !rootEl.value) return

  const aboutSection = rootEl.value.querySelector<HTMLElement>('.about')
  if (!aboutSection) return

  const scrollLimit = Math.max(0, aboutSection.getBoundingClientRect().top + window.scrollY)
  if (window.scrollY > scrollLimit + 1) {
    window.scrollTo(0, scrollLimit)
  }
}

const queueMobileHomeScrollClamp = () => {
  if (!isMobile.value || mobileScrollRaf !== null) return
  mobileScrollRaf = requestAnimationFrame(clampMobileHomeScroll)
}

const updateIsMobile = () => {
  isMobile.value = window.innerWidth <= MOBILE_BREAKPOINT
  queueMobileHomeScrollClamp()
}

const posts = computed<ArticleSummary[]>(() => {
  if (!state.fetched) return []
  const sorted = [...state.summaries].sort((a, b) => a.id - b.id).reverse()
  return isMobile.value ? sorted.slice(0, 1) : sorted.slice(0, 3)
})

const goTextHomepage = () => {
  router.push('/text-homepage')
}

const goToArticle = (id: number) => {
  router.push(`/article/${id}`)
}

const handleTitlePointer = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return

  const title = event.currentTarget as HTMLElement
  const rect = title.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const normalizedX = (x / rect.width) - 0.5
  const normalizedY = (y / rect.height) - 0.5

  title.style.setProperty('--title-x', `${x}px`)
  title.style.setProperty('--title-y', `${y}px`)
  title.style.setProperty('--title-rotate-x', `${(-normalizedY * 4.5).toFixed(2)}deg`)
  title.style.setProperty('--title-rotate-y', `${(normalizedX * 5.5).toFixed(2)}deg`)
  title.style.setProperty('--title-shift-x', `${(normalizedX * 7).toFixed(2)}px`)
  title.style.setProperty('--title-shift-y', `${(normalizedY * 4).toFixed(2)}px`)
  title.style.setProperty('--title-accent-shift', `${(normalizedX * 34).toFixed(2)}%`)
  title.style.setProperty('--title-glint-opacity', '1')
}

const resetTitlePointer = (event: PointerEvent) => {
  const title = event.currentTarget as HTMLElement
  title.style.setProperty('--title-rotate-x', '0deg')
  title.style.setProperty('--title-rotate-y', '0deg')
  title.style.setProperty('--title-shift-x', '0px')
  title.style.setProperty('--title-shift-y', '0px')
  title.style.setProperty('--title-accent-shift', '0%')
  title.style.setProperty('--title-glint-opacity', '0')
}

const handleCardPointer = (event: MouseEvent) => {
  const card = event.currentTarget as HTMLElement
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const rotateX = ((y / rect.height) - 0.5) * -4
  const rotateY = ((x / rect.width) - 0.5) * 5

  card.style.setProperty('--pointer-x', `${x}px`)
  card.style.setProperty('--pointer-y', `${y}px`)
  card.style.setProperty('--rotate-x', `${rotateX}deg`)
  card.style.setProperty('--rotate-y', `${rotateY}deg`)
}

const resetCardPointer = (event: MouseEvent) => {
  const card = event.currentTarget as HTMLElement
  card.style.setProperty('--rotate-x', '0deg')
  card.style.setProperty('--rotate-y', '0deg')
}

onMounted(() => {
  fetchArticleSummaries()
  updateIsMobile()
  window.addEventListener('resize', updateIsMobile)
  window.addEventListener('scroll', queueMobileHomeScrollClamp, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateIsMobile)
  window.removeEventListener('scroll', queueMobileHomeScrollClamp)

  if (mobileScrollRaf !== null) {
    cancelAnimationFrame(mobileScrollRaf)
    mobileScrollRaf = null
  }
})
</script>

<style scoped>
.home-page {
  --section-fade-duration: 1.05s;
  --section-fade-distance: 54px;
  --section-fade-blur: 9px;
  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background: transparent;
}

.sections { position: relative; }

.section {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 100svh;
  overflow: hidden;
  padding: 150px 0 92px;
}

.container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 24px;
}

.observe-section .fade-item {
  --section-shift: var(--section-fade-distance);
  --section-blur: var(--section-fade-blur);
  opacity: 0;
  translate: 0 var(--section-shift);
  filter: blur(var(--section-blur));
  will-change: opacity, translate, filter;
  transition:
    opacity var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    translate var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    filter var(--section-fade-duration) var(--ease-out) var(--delay, 0s);
}

.observe-section .post-card.fade-item {
  transition:
    opacity var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    translate var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    filter var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    transform 0.7s var(--ease-out),
    box-shadow 0.55s ease,
    border-color 0.45s ease;
}

.observe-section.is-visible .fade-item {
  opacity: 1;
  --section-shift: 0px;
  --section-blur: 0px;
}

.observe-section.is-hidden-down .fade-item {
  opacity: 0;
  --section-shift: var(--section-fade-distance);
  --section-blur: var(--section-fade-blur);
}

.observe-section.is-hidden-up .fade-item {
  opacity: 0;
  --section-shift: calc(var(--section-fade-distance) * -1);
  --section-blur: var(--section-fade-blur);
}

.hero { justify-content: center; text-align: center; }

.hero-aura,
.hero-orbit,
.hero-spark { position: absolute; pointer-events: none; }

.hero-aura { inset: 0; overflow: hidden; }

.hero-orbit {
  top: 50%;
  left: 50%;
  border: 1px solid rgba(16, 24, 40, 0.08);
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.hero-orbit--one {
  width: min(76vw, 960px);
  aspect-ratio: 1;
  animation: orbit-breathe 9s ease-in-out infinite;
}

.hero-orbit--two {
  width: min(58vw, 720px);
  aspect-ratio: 1;
  border-style: dashed;
  border-color: rgba(53, 87, 245, 0.12);
  animation: orbit-spin 42s linear infinite;
}

.hero-spark {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 34px rgba(53, 87, 245, 0.78);
}

.hero-spark--one { top: 24%; right: 19%; animation: spark-float 6s ease-in-out infinite; }

.hero-spark--two {
  bottom: 22%;
  left: 17%;
  width: 7px;
  height: 7px;
  background: var(--mint);
  box-shadow: 0 0 26px rgba(34, 184, 167, 0.78);
  animation: spark-float 7.5s ease-in-out -2s infinite;
}

.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
  color: var(--muted);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.hero-kicker i {
  display: block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 5px rgba(34, 184, 167, 0.12);
}

.hero-title {
  --title-x: 50%;
  --title-y: 50%;
  --title-rotate-x: 0deg;
  --title-rotate-y: 0deg;
  --title-shift-x: 0px;
  --title-shift-y: 0px;
  --title-accent-shift: 0%;
  --title-glint-opacity: 0;
  position: relative;
  width: 100%;
  max-width: 1050px;
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(4rem, 8.4vw, 7.7rem);
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 0.96;
  isolation: isolate;
}

.hero-title-copy {
  position: relative;
  z-index: 1;
  display: inline-block;
  transform:
    translate3d(var(--title-shift-x), var(--title-shift-y), 0)
    perspective(900px)
    rotateX(var(--title-rotate-x))
    rotateY(var(--title-rotate-y));
  transform-origin: center 60%;
  filter: drop-shadow(0 18px 34px rgba(16, 24, 40, 0.035));
  will-change: transform;
  transition:
    transform 0.5s var(--ease-out),
    filter 0.5s ease;
}

.hero-title:hover .hero-title-copy {
  filter: drop-shadow(0 24px 44px rgba(16, 24, 40, 0.075));
}

.hero-title-glint {
  position: absolute;
  top: var(--title-y);
  left: var(--title-x);
  z-index: 0;
  width: clamp(150px, 24vw, 280px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(53, 87, 245, 0.18) 0%,
    rgba(34, 184, 167, 0.08) 34%,
    transparent 72%
  );
  opacity: var(--title-glint-opacity);
  filter: blur(8px);
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: opacity 0.35s ease;
  will-change: top, left, opacity;
}

.title-accent {
  position: relative;
  display: inline-block;
  padding: 0 0.06em;
  background: linear-gradient(100deg, #3155ef 8%, #7d65ff 50%, #17aa9b 96%);
  background-size: 180% 100%;
  background-position: calc(50% + var(--title-accent-shift)) 50%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  transition: background-position 0.45s var(--ease-out);
}

.title-accent::after {
  content: '';
  position: absolute;
  right: 8%;
  bottom: -0.06em;
  left: 4%;
  height: 0.04em;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, rgba(53, 87, 245, 0.5), transparent);
  transform-origin: center;
  animation: underline-in 1.15s var(--ease-out) 0.45s both;
}

.hero-subtitle {
  width: 100%;
  max-width: 650px;
  margin: 34px 0 38px;
  color: var(--muted);
  font-size: clamp(1rem, 1.6vw, 1.16rem);
  line-height: 1.8;
}

.cta-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 18px;
  overflow: hidden;
  padding: 8px 9px 8px 24px;
  border: 1px solid rgba(16, 24, 40, 0.08);
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 18px 40px rgba(16, 24, 40, 0.18);
  transition: transform 0.5s var(--ease-out), box-shadow 0.5s ease;
}

.cta-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.19) 48%, transparent 74%);
  transform: translateX(-110%);
  transition: transform 0.8s var(--ease-out);
}

.cta-button:hover { transform: translateY(-3px); box-shadow: 0 24px 50px rgba(16, 24, 40, 0.24); }
.cta-button:hover::before { transform: translateX(110%); }

.cta-arrow {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  font-size: 1rem;
  transition: transform 0.5s var(--ease-out), background 0.3s ease;
}

.cta-button:hover .cta-arrow { transform: rotate(45deg); background: #dffbf5; }

.hero-foot {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 76px;
  color: var(--muted-light);
  font-size: 0.61rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.scroll-line {
  position: relative;
  display: block;
  width: 86px;
  height: 1px;
  overflow: hidden;
  background: rgba(16, 24, 40, 0.12);
}

.scroll-line::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--ink);
  transform: translateX(-100%);
  animation: line-travel 2.8s var(--ease-out) infinite;
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 42px;
}

.section-heading--center { justify-content: center; text-align: center; }

.section-kicker {
  display: block;
  margin-bottom: 9px;
  color: var(--accent);
  font-size: 0.66rem;
  font-weight: 750;
  letter-spacing: 0.18em;
}

.section-title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.6rem, 5vw, 4.4rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.section-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--line-strong);
  color: var(--ink-soft);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  transition: gap 0.4s var(--ease-out), border-color 0.3s ease;
}

.section-link span { transition: transform 0.4s var(--ease-out); }
.section-link:hover { gap: 17px; border-color: var(--accent); }
.section-link:hover span { transform: rotate(45deg); }

.posts-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  perspective: 1200px;
}

.post-card {
  --pointer-x: 50%;
  --pointer-y: 50%;
  --rotate-x: 0deg;
  --rotate-y: 0deg;
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.58);
  box-shadow: 0 18px 55px rgba(30, 42, 68, 0.08);
  transform: perspective(1000px) rotateX(var(--rotate-x)) rotateY(var(--rotate-y));
  transform-style: preserve-3d;
  cursor: pointer;
}

.post-card:hover {
  border-color: rgba(53, 87, 245, 0.2);
  box-shadow: 0 34px 80px rgba(30, 42, 68, 0.14);
  transform: perspective(1000px) rotateX(var(--rotate-x)) rotateY(var(--rotate-y)) translateY(-9px);
}

.post-card-glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: 0;
  background: radial-gradient(320px circle at var(--pointer-x) var(--pointer-y), color-mix(in srgb, var(--card-accent) 32%, transparent), transparent 68%);
  transition: opacity 0.45s ease;
  pointer-events: none;
}

.post-card:hover .post-card-glow { opacity: 1; }

.post-image {
  position: relative;
  z-index: 1;
  height: 205px;
  margin: 10px 10px 0;
  overflow: hidden;
  border-radius: 19px;
  background: radial-gradient(circle at 72% 18%, rgba(255, 255, 255, 0.8), transparent 27%), linear-gradient(135deg, #b9c9ff 0%, var(--card-accent) 55%, #eef2ff 100%);
  transform: translateZ(28px);
}

.post-image::before {
  content: '';
  position: absolute;
  width: 165px;
  height: 165px;
  right: -32px;
  bottom: -52px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  box-shadow: 0 0 0 24px rgba(255, 255, 255, 0.1), 0 0 0 52px rgba(255, 255, 255, 0.06);
  transition: transform 0.9s var(--ease-out);
}

.post-image::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.36;
  background-image: linear-gradient(rgba(255, 255, 255, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.3) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: linear-gradient(135deg, #000, transparent 72%);
}

.post-card:hover .post-image::before { transform: translate(-14px, -10px) scale(1.08); }

.post-number {
  position: absolute;
  top: 16px;
  left: 18px;
  z-index: 2;
  color: rgba(16, 24, 40, 0.72);
  font-family: var(--font-display);
  font-size: 2.3rem;
  font-weight: 500;
  letter-spacing: -0.06em;
}

.post-category {
  position: absolute;
  bottom: 15px;
  left: 16px;
  z-index: 2;
  padding: 7px 11px;
  border: 1px solid rgba(255, 255, 255, 0.62);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.42);
  color: var(--ink-soft);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.post-monogram {
  position: absolute;
  right: 18px;
  bottom: 10px;
  z-index: 1;
  color: rgba(255, 255, 255, 0.54);
  font-family: var(--font-display);
  font-size: 7.4rem;
  font-weight: 500;
  line-height: 0.9;
  transform: translateZ(18px);
  transition: transform 0.75s var(--ease-out);
}

.post-card:hover .post-monogram { transform: translate3d(-5px, -6px, 24px) scale(1.04); }

.post-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  min-height: 210px;
  padding: 25px 26px 22px;
  transform: translateZ(34px);
}

.post-card h4 {
  margin: 0 0 12px;
  color: var(--ink);
  font-size: 1.24rem;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.35;
}

.post-card p {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.72;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.post-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 24px;
  color: var(--ink-soft);
  font-size: 0.76rem;
  font-weight: 650;
}

.post-arrow {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  transition: transform 0.45s var(--ease-out), background 0.35s ease;
}

.post-card:hover .post-arrow { background: var(--ink); color: #fff; transform: rotate(45deg); }

.posts-status {
  display: grid;
  min-height: 300px;
  place-items: center;
  border: 1px dashed rgba(16, 24, 40, 0.13);
  border-radius: 26px;
  color: var(--muted);
  font-size: 0.92rem;
  background: rgba(255, 255, 255, 0.26);
}

.about-content {
  display: grid;
  grid-template-columns: minmax(280px, 0.82fr) minmax(0, 1.18fr);
  align-items: center;
  gap: clamp(54px, 8vw, 110px);
  max-width: 1000px;
  margin: 0 auto;
}

.about-portrait { position: relative; display: flex; flex-direction: column; align-items: center; }

.portrait-glow {
  position: absolute;
  top: 8%;
  left: 50%;
  width: 96%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: conic-gradient(from 160deg, rgba(53, 87, 245, 0.28), rgba(34, 184, 167, 0.22), rgba(255, 138, 107, 0.18), rgba(53, 87, 245, 0.28));
  filter: blur(34px);
  transform: translateX(-50%);
}

.about-image {
  position: relative;
  width: min(100%, 340px);
  aspect-ratio: 0.84;
  overflow: hidden;
  border: 8px solid rgba(255, 255, 255, 0.62);
  border-radius: 43% 57% 48% 52% / 38% 42% 58% 62%;
  box-shadow: 0 30px 70px rgba(28, 38, 62, 0.16);
  animation: portrait-morph 10s ease-in-out infinite alternate;
}

.about-image::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 56%, rgba(10, 18, 35, 0.24));
  pointer-events: none;
}

.about-image-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right top;
  transform: scale(1.03);
  transition: transform 1.2s var(--ease-out);
}

.about-portrait:hover .about-image-img { transform: scale(1.09); }

.portrait-label {
  position: relative;
  z-index: 2;
  margin-top: -18px;
  padding: 9px 15px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 999px;
  background: rgba(248, 248, 245, 0.8);
  color: var(--ink-soft);
  font-size: 0.58rem;
  font-weight: 750;
  letter-spacing: 0.16em;
  box-shadow: 0 14px 34px rgba(27, 38, 61, 0.12);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.about-text { position: relative; padding: 12px 0; text-align: left; }

.about-quote {
  position: absolute;
  top: -52px;
  left: -28px;
  color: rgba(53, 87, 245, 0.13);
  font-family: var(--font-display);
  font-size: 8rem;
  line-height: 1;
  pointer-events: none;
}

.about-text p {
  position: relative;
  margin: 0 0 22px;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.9;
}

.about-text .about-lead {
  color: var(--ink-soft);
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 2.8vw, 2.15rem);
  font-weight: 500;
  letter-spacing: -0.025em;
  line-height: 1.5;
}

.about-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 30px; }

.about-tags span {
  padding: 8px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.35);
  color: var(--ink-soft);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@keyframes orbit-breathe {
  0%, 100% { opacity: 0.64; transform: translate(-50%, -50%) scale(0.98); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.03); }
}

@keyframes orbit-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
@keyframes spark-float { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(18px, -22px, 0); } }
@keyframes underline-in { from { transform: scaleX(0); opacity: 0; } to { transform: scaleX(1); opacity: 1; } }
@keyframes line-travel { 0% { transform: translateX(-100%); } 55%, 100% { transform: translateX(100%); } }

@keyframes portrait-morph {
  0% { border-radius: 43% 57% 48% 52% / 38% 42% 58% 62%; }
  100% { border-radius: 53% 47% 57% 43% / 48% 55% 45% 52%; }
}

@media (pointer: coarse) {
  .hero-title-glint {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .observe-section .fade-item,
  .post-card,
  .cta-button,
  .post-arrow,
  .about-image,
  .about-image-img,
  .hero-title-copy,
  .hero-title-glint,
  .title-accent {
    transition: none;
    animation: none;
  }

  .observe-section .fade-item { opacity: 1; translate: 0 0; filter: none; }
  .hero-title-copy { transform: none !important; }
  .hero-title-glint { display: none; }
  .hero-orbit, .hero-spark, .scroll-line::after, .title-accent::after { animation: none; }
}

@media (max-width: 980px) {
  .posts-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .post-card:nth-child(n + 3) { display: none; }
  .about-content { gap: 52px; }
  .about-quote { left: -10px; }
}

@media (max-width: 768px) {
  .section { min-height: auto; padding: 126px 0 68px; }
  .hero { min-height: 100svh; padding-top: 116px; }
  .container { padding: 0 18px; }
  .hero-orbit--one { width: 120vw; }
  .hero-orbit--two { width: 92vw; }

  .hero-kicker {
    margin-bottom: 22px;
    font-size: 0.61rem;
    letter-spacing: 0.13em;
  }

  .hero-title {
    max-width: 100%;
    font-size: clamp(2.8rem, 12.8vw, 4.2rem);
    line-height: 1.06;
    overflow-wrap: anywhere;
  }

  .hero-title-copy {
    transform: none;
  }

  .hero-subtitle {
    margin: 26px 0 30px;
    font-size: 0.94rem;
    line-height: 1.75;
  }

  .hero-subtitle br { display: none; }
  .cta-button { padding-left: 20px; font-size: 0.86rem; }
  .cta-arrow { width: 35px; height: 35px; }
  .hero-foot { margin-top: 54px; font-size: 0.55rem; }
  .hero-foot span:last-child { display: none; }
  .section-heading { align-items: flex-start; margin-bottom: 32px; }
  .section-title { font-size: 2.8rem; }
  .section-link { margin-top: 22px; font-size: 0.75rem; }
  .posts-grid { grid-template-columns: 1fr; }
  .post-card:nth-child(n + 2) { display: none; }
  .post-image { height: 210px; }
  .post-copy { min-height: 190px; }
  .about-content { grid-template-columns: 1fr; gap: 56px; }
  .about-image { width: min(78vw, 310px); }
  .about-text { text-align: center; }
  .about-text .about-lead { font-size: 1.55rem; }
  .about-tags { justify-content: center; }
  .about-quote { top: -46px; left: 0; font-size: 6rem; }
}
</style>