<template>
  <div class="projects-page">
    <HeaderComponent />

    <main class="content">
      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">SELECTED WORKS · 2025—2026</span>
          <h1>
            把想法，做成
            <em>真实的作品。</em>
          </h1>
          <p>
            这里收集我参与设计与开发的各类项目。它们关于界面、工具、数据和一点点尚未命名的好奇心。
          </p>

          <div class="hero-meta">
            <div class="meta-stat">
              <strong>{{ String(projects.length).padStart(2, '0') }}</strong>
              <span>PROJECTS</span>
            </div>
            <span class="meta-divider"></span>
            <div class="meta-stat">
              <strong>{{ String(disciplineCount).padStart(2, '0') }}</strong>
              <span>DISCIPLINES</span>
            </div>
            <span class="scroll-hint">SCROLL TO EXPLORE <i></i></span>
          </div>
        </div>

        <div class="hero-art" aria-hidden="true">
          <div class="art-shell">
            <span class="art-index">01 / {{ String(projects.length).padStart(2, '0') }}</span>
            <span class="art-orbit art-orbit--one"></span>
            <span class="art-orbit art-orbit--two"></span>
            <div class="art-core">
              <span class="art-core-mark">S</span>
              <span class="art-core-line"></span>
            </div>
            <span class="art-dot art-dot--one"></span>
            <span class="art-dot art-dot--two"></span>
            <span class="art-label">BUILD / SHIP / LEARN</span>
          </div>
        </div>
      </section>

      <section id="archive" class="archive">
        <header class="archive-head">
          <div class="archive-title">
            <span class="eyebrow">PROJECT ARCHIVE</span>
            <h2>项目档案</h2>
          </div>

          <div class="filters" role="tablist" aria-label="项目分类">
            <button
              v-for="category in availableProjectCategories"
              :key="category"
              type="button"
              class="filter-btn"
              :class="{ active: activeCategory === category }"
              :aria-selected="activeCategory === category"
              role="tab"
              @click="activeCategory = category"
            >
              {{ category }}
            </button>
          </div>
        </header>

        <TransitionGroup name="project-list" tag="div" class="projects-grid">
          <article
            v-for="(project, index) in filteredProjects"
            :key="project.id"
            class="project-card"
            :class="{ 'project-card--featured': project.featured }"
            :style="{
              '--project-accent': project.accent,
              '--project-accent-soft': project.accentSoft,
              '--project-index': index
            }"
            @pointermove="handleProjectPointer"
            @pointerleave="resetProjectPointer"
          >
            <span class="project-glow" aria-hidden="true"></span>

            <div
              class="project-preview"
              :class="[`preview--${project.visual}`, { 'project-preview--has-cover': project.cover }]"
            >
              <img
                v-if="project.cover"
                class="project-cover"
                :src="project.cover"
                :alt="`${project.name} 项目预览`"
              />

              <div class="preview-head">
                <span>PRJ / {{ String(index + 1).padStart(2, '0') }}</span>
                <span class="preview-status">{{ project.status }}</span>
              </div>

              <div v-if="!project.cover" class="visual-stage" aria-hidden="true">
                <span class="visual-shape visual-shape--one"></span>
                <span class="visual-shape visual-shape--two"></span>
                <span class="visual-shape visual-shape--three"></span>
                <span class="visual-cross"></span>
              </div>

              <span v-if="!project.cover" class="preview-monogram" aria-hidden="true">{{ project.name.slice(0, 1) }}</span>
              <span v-if="!project.cover" class="preview-grid" aria-hidden="true"></span>
            </div>

            <div class="project-body">
              <div class="project-meta">
                <span>{{ project.category }}</span>
                <span>{{ project.year }}</span>
              </div>

              <h3>{{ project.name }}</h3>
              <p class="project-subtitle">{{ project.subtitle }}</p>
              <p class="project-description">{{ project.description }}</p>

              <div class="tech-list" aria-label="技术栈">
                <span v-for="tech in project.tech" :key="tech">{{ tech }}</span>
              </div>

              <div class="project-links">
                <router-link v-if="project.detailPath" :to="project.detailPath">
                  项目详情
                  <span>↗</span>
                </router-link>
                <a
                  v-if="project.href"
                  :href="project.href"
                  :target="isExternal(project.href) ? '_blank' : undefined"
                  :rel="isExternal(project.href) ? 'noreferrer' : undefined"
                >
                  在线预览
                  <span>↗</span>
                </a>
                <a
                  v-if="project.repo"
                  :href="project.repo"
                  target="_blank"
                  rel="noreferrer"
                >
                  查看源码
                  <span>↗</span>
                </a>
                <span v-if="!project.detailPath && !project.href && !project.repo" class="coming-soon">COMING SOON</span>
              </div>
            </div>
          </article>
        </TransitionGroup>

        <div v-if="filteredProjects.length === 0" class="empty-state">
          <span>EMPTY ARCHIVE</span>
          <p>这个分类下暂时还没有项目。</p>
        </div>
      </section>

      <footer class="page-footer">
        <span>MORE IDEAS IN PROGRESS</span>
        <a href="https://github.com/xiaosun734" target="_blank" rel="noreferrer">
          GITHUB / XIAOSUN734 <span>↗</span>
        </a>
      </footer>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import HeaderComponent from '@/components/header-component.vue'
import { projectCategories, projects } from '@/data/projects'

const activeCategory = ref<(typeof projectCategories)[number]>('全部')

const filteredProjects = computed(() => {
  if (activeCategory.value === '全部') return projects
  return projects.filter(project => project.category === activeCategory.value)
})

const availableProjectCategories = computed(() => [
  ...projectCategories.filter(category => (
    category === '全部' || projects.some(project => project.category === category)
  ))
])

const disciplineCount = computed(() => new Set(projects.map(project => project.category)).size)

const isExternal = (href: string) => /^https?:\/\//.test(href)

const handleProjectPointer = (event: PointerEvent) => {
  if (event.pointerType === 'touch') return

  const card = event.currentTarget as HTMLElement
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const rotateX = ((y / rect.height) - 0.5) * -2.6
  const rotateY = ((x / rect.width) - 0.5) * 3.2

  card.style.setProperty('--pointer-x', `${x}px`)
  card.style.setProperty('--pointer-y', `${y}px`)
  card.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`)
  card.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`)
  card.style.setProperty('--glow-opacity', '1')
}

const resetProjectPointer = (event: PointerEvent) => {
  const card = event.currentTarget as HTMLElement
  card.style.setProperty('--rotate-x', '0deg')
  card.style.setProperty('--rotate-y', '0deg')
  card.style.setProperty('--glow-opacity', '0')
}
</script>

<style scoped>
.projects-page {
  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background: transparent;
}

.content {
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.16fr) minmax(340px, 0.84fr);
  gap: clamp(48px, 7vw, 96px);
  align-items: center;
  min-height: 100svh;
  padding: 148px 0 82px;
}

.hero-copy {
  position: relative;
  z-index: 1;
  animation: hero-in 1s var(--ease-out) both;
}

.eyebrow {
  display: block;
  margin-bottom: 18px;
  color: var(--accent);
  font-size: 0.65rem;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.hero h1 {
  max-width: 760px;
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(4rem, 7vw, 7.1rem);
  font-weight: 500;
  letter-spacing: -0.06em;
  line-height: 0.98;
}

.hero h1 em {
  display: block;
  background: linear-gradient(100deg, #3155ef 6%, #7b61d1 52%, #18aa9b 96%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-style: normal;
}

.hero p {
  max-width: 590px;
  margin: 29px 0 0;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.9;
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 52px;
}

.meta-stat { display: flex; align-items: baseline; gap: 8px; }

.meta-stat strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 2.1rem;
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1;
}

.meta-stat span {
  color: var(--muted-light);
  font-size: 0.54rem;
  font-weight: 750;
  letter-spacing: 0.15em;
}

.meta-divider { width: 1px; height: 30px; background: var(--line-strong); }

.scroll-hint {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
  color: var(--muted-light);
  font-size: 0.54rem;
  font-weight: 750;
  letter-spacing: 0.14em;
}

.scroll-hint i {
  position: relative;
  display: block;
  width: 52px;
  height: 1px;
  overflow: hidden;
  background: var(--line-strong);
}

.scroll-hint i::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--ink);
  transform: translateX(-100%);
  animation: hint-line 2.7s var(--ease-out) infinite;
}

.hero-art {
  display: flex;
  justify-content: flex-end;
  animation: art-in 1.15s var(--ease-out) 0.14s both;
}

.art-shell {
  position: relative;
  width: min(100%, 440px);
  aspect-ratio: 0.88;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 42% 58% 38% 62% / 48% 42% 58% 52%;
  background:
    radial-gradient(circle at 65% 24%, rgba(255, 255, 255, 0.76), transparent 24%),
    linear-gradient(145deg, rgba(205, 215, 255, 0.92), rgba(190, 236, 228, 0.7) 58%, rgba(255, 221, 211, 0.62));
  box-shadow:
    0 40px 100px rgba(28, 38, 62, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  animation: art-morph 11s ease-in-out infinite alternate;
}

.art-shell::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.28) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.28) 1px, transparent 1px);
  background-size: 46px 46px;
  mask-image: linear-gradient(135deg, #000, transparent 72%);
  pointer-events: none;
}

.art-index {
  position: absolute;
  top: 25px;
  left: 27px;
  z-index: 2;
  color: rgba(16, 24, 40, 0.55);
  font-family: var(--font-display);
  font-size: 1.1rem;
  letter-spacing: -0.02em;
}

.art-label {
  position: absolute;
  right: 28px;
  bottom: 25px;
  z-index: 2;
  color: rgba(16, 24, 40, 0.48);
  font-size: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.17em;
}

.art-orbit {
  position: absolute;
  top: 50%;
  left: 50%;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 50%;
  transform: translate(-50%, -50%);
}

.art-orbit--one {
  width: 78%;
  aspect-ratio: 1;
  box-shadow: 0 0 0 38px rgba(255, 255, 255, 0.08);
  animation: ring-pulse 7s ease-in-out infinite;
}

.art-orbit--two {
  width: 52%;
  aspect-ratio: 1;
  border-style: dashed;
  animation: ring-spin 26s linear infinite;
}

.art-core {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  width: 132px;
  height: 132px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.84);
  border-radius: 38px;
  background: rgba(255, 255, 255, 0.28);
  box-shadow: 0 24px 54px rgba(30, 42, 68, 0.12);
  transform: translate(-50%, -50%) rotate(-7deg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.art-core-mark {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 4.7rem;
  font-weight: 500;
  line-height: 1;
}

.art-core-line {
  position: absolute;
  right: 30px;
  bottom: 28px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 18px rgba(34, 184, 167, 0.9);
}

.art-dot {
  position: absolute;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 26px rgba(53, 87, 245, 0.7);
}

.art-dot--one { top: 20%; right: 22%; animation: dot-float 5s ease-in-out infinite; }
.art-dot--two {
  bottom: 24%;
  left: 18%;
  width: 7px;
  height: 7px;
  background: var(--mint);
  box-shadow: 0 0 22px rgba(34, 184, 167, 0.7);
  animation: dot-float 6.5s ease-in-out -2s infinite;
}

.archive { padding: 20px 0 92px; }

.archive-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 30px;
  margin-bottom: 30px;
}

.archive-title .eyebrow { margin-bottom: 8px; }

.archive-title h2 {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 5vw, 4.8rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1;
}

.filters { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 7px; }

.filter-btn {
  padding: 9px 14px;
  border: 1px solid rgba(16, 24, 40, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.42);
  color: var(--muted);
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 650;
  cursor: pointer;
  transition:
    color 0.3s ease,
    background 0.3s ease,
    border-color 0.3s ease,
    transform 0.35s var(--ease-out);
}

.filter-btn:hover { color: var(--ink); background: rgba(255, 255, 255, 0.7); transform: translateY(-2px); }
.filter-btn.active {
  border-color: var(--ink);
  background: var(--ink);
  color: #fff;
  box-shadow: 0 10px 25px rgba(16, 24, 40, 0.15);
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  perspective: 1400px;
}

.project-card {
  --pointer-x: 50%;
  --pointer-y: 50%;
  --rotate-x: 0deg;
  --rotate-y: 0deg;
  --glow-opacity: 0;
  position: relative;
  display: grid;
  min-width: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.5);
  box-shadow: 0 20px 58px rgba(30, 42, 68, 0.075);
  transform: perspective(1200px) rotateX(var(--rotate-x)) rotateY(var(--rotate-y));
  transform-style: preserve-3d;
  transition: transform 0.65s var(--ease-out), border-color 0.4s ease, box-shadow 0.55s ease, opacity 0.45s ease;
}

.project-card:hover {
  border-color: color-mix(in srgb, var(--project-accent) 26%, white);
  box-shadow: 0 36px 86px rgba(30, 42, 68, 0.13);
  transform: perspective(1200px) rotateX(var(--rotate-x)) rotateY(var(--rotate-y)) translateY(-6px);
}

.project-card--featured { grid-column: 1 / -1; grid-template-columns: minmax(0, 1.15fr) minmax(330px, 0.85fr); }

.project-glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: var(--glow-opacity);
  background: radial-gradient(460px circle at var(--pointer-x) var(--pointer-y), color-mix(in srgb, var(--project-accent) 16%, transparent), transparent 68%);
  pointer-events: none;
  transition: opacity 0.4s ease;
}

.project-preview {
  position: relative;
  z-index: 1;
  min-height: 292px;
  margin: 10px 10px 0;
  overflow: hidden;
  border-radius: 21px;
  background: radial-gradient(circle at 72% 18%, rgba(255, 255, 255, 0.8), transparent 27%), linear-gradient(135deg, var(--project-accent-soft), #f2f5ff 62%, #ffffff);
  transform: translateZ(24px);
}

.project-card--featured .project-preview { min-height: 430px; margin: 10px 0 10px 10px; }

.preview-head {
  position: absolute;
  top: 18px;
  right: 18px;
  left: 18px;
  z-index: 4;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: rgba(16, 24, 40, 0.54);
  font-size: 0.54rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.preview-status {
  padding: 5px 8px;
  border: 1px solid rgba(255, 255, 255, 0.58);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.preview-grid {
  position: absolute;
  inset: 0;
  opacity: 0.38;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.32) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.32) 1px, transparent 1px);
  background-size: 42px 42px;
  mask-image: linear-gradient(140deg, #000, transparent 76%);
}

.visual-stage { position: absolute; inset: 12%; }

.visual-shape {
  position: absolute;
  display: block;
  border: 1px solid rgba(255, 255, 255, 0.72);
  box-shadow: 0 0 0 24px rgba(255, 255, 255, 0.08);
  transition: transform 0.9s var(--ease-out), border-radius 0.9s var(--ease-out);
}

.visual-shape--one { top: 36%; left: 28%; width: 34%; aspect-ratio: 1; border-radius: 50%; }
.visual-shape--two { right: 18%; bottom: 22%; width: 27%; aspect-ratio: 1; border-radius: 38% 62% 58% 42%; }
.visual-shape--three { top: 20%; right: 24%; width: 12%; aspect-ratio: 1; border-radius: 35%; transform: rotate(18deg); }

.visual-cross {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1px;
  height: 62%;
  background: rgba(255, 255, 255, 0.54);
  transform: translate(-50%, -50%) rotate(24deg);
}

.project-card:hover .visual-shape--one { transform: translate(-8px, -10px) scale(1.04); }
.project-card:hover .visual-shape--two { transform: translate(9px, 8px) rotate(8deg); }
.project-card:hover .visual-shape--three { transform: translate(4px, -5px) rotate(38deg); }

.preview--pulse {
  background: repeating-linear-gradient(90deg, transparent 0 18px, rgba(255, 255, 255, 0.2) 18px 19px), linear-gradient(135deg, #c4eee9, #e9fbf8);
}

.preview--atlas {
  background: radial-gradient(circle at 32% 40%, rgba(255, 255, 255, 0.76), transparent 24%), linear-gradient(135deg, #dfd8ff, #f4f1ff);
}

.preview--terminal {
  background: linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px), #182132;
  background-size: 28px 28px;
}

.preview--terminal .preview-head { color: rgba(255, 255, 255, 0.58); }
.preview--terminal .preview-status { border-color: rgba(255, 255, 255, 0.13); background: rgba(255, 255, 255, 0.06); }
.preview--terminal .visual-shape { border-color: rgba(255, 255, 255, 0.16); }

.preview--prism {
  background: radial-gradient(circle at 22% 22%, rgba(255, 255, 255, 0.8), transparent 22%), conic-gradient(from 210deg at 60% 54%, #ffd3e4, #d9d4ff, #b8ede3, #ffe0c4, #ffd3e4);
}

.preview--journal {
  background: linear-gradient(90deg, transparent 12%, rgba(255, 255, 255, 0.48) 12% 12.3%, transparent 12.3%), linear-gradient(135deg, #cdd8ff, #eff3ff 65%, #fff);
}

.preview--agri-iot {
  background:
    radial-gradient(circle at 24% 28%, rgba(49, 214, 196, 0.2), transparent 34%),
    linear-gradient(145deg, #07111d, #0b2230);
}

.preview--tdma-mesh {
  background:
    radial-gradient(circle at 25% 30%, rgba(70, 135, 235, 0.22), transparent 38%),
    linear-gradient(145deg, #07101e, #0b1b31);
}

.preview--double-zero {
  background:
    radial-gradient(circle at 50% 40%, rgba(123, 97, 255, 0.2), transparent 42%),
    linear-gradient(145deg, #0b0b13, #13101f);
}

.project-preview--has-cover {
  background: #0b0b13;
}

.project-preview--has-cover::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background:
    linear-gradient(180deg, rgba(5, 7, 15, 0.44), transparent 28%, transparent 72%, rgba(5, 7, 15, 0.26)),
    linear-gradient(90deg, rgba(5, 7, 15, 0.18), transparent 26%);
  pointer-events: none;
}

.project-cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 1s var(--ease-out);
}

.project-card:hover .project-cover {
  transform: scale(1.025);
}

.project-preview--has-cover .preview-head {
  color: rgba(255, 255, 255, 0.72);
}

.project-preview--has-cover .preview-status {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(9, 10, 20, 0.42);
  color: rgba(255, 255, 255, 0.78);
}

.preview-monogram {
  position: absolute;
  right: 20px;
  bottom: 5px;
  z-index: 1;
  color: rgba(255, 255, 255, 0.5);
  font-family: var(--font-display);
  font-size: clamp(6rem, 12vw, 11rem);
  font-weight: 500;
  line-height: 0.9;
  transform: translateZ(18px);
  transition: transform 0.8s var(--ease-out);
}

.project-card:hover .preview-monogram { transform: translate3d(-6px, -8px, 26px) scale(1.03); }

.project-body {
  position: relative;
  z-index: 1;
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 26px;
  transform: translateZ(30px);
}

.project-card--featured .project-body { justify-content: center; padding: 48px 44px; }

.project-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  color: var(--muted-light);
  font-size: 0.59rem;
  font-weight: 750;
  letter-spacing: 0.12em;
}

.project-meta span:first-child { color: var(--project-accent); }
.project-meta span + span::before { content: '·'; margin-right: 10px; color: var(--muted-light); }

.project-card h3 {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 4vw, 3.8rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 1;
}

.project-subtitle { margin: 9px 0 0; color: var(--ink-soft); font-size: 0.84rem; font-weight: 600; }
.project-description { margin: 20px 0 0; color: var(--muted); font-size: 0.87rem; line-height: 1.78; }
.tech-list { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 24px; }

.tech-list span {
  padding: 6px 9px;
  border: 1px solid rgba(16, 24, 40, 0.07);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.38);
  color: var(--muted);
  font-size: 0.61rem;
  font-weight: 650;
}

.project-links { display: flex; flex-wrap: wrap; gap: 9px; margin-top: auto; padding-top: 27px; }

.project-links a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--ink-soft);
  font-size: 0.69rem;
  font-weight: 650;
  text-decoration: none;
  transition: color 0.3s ease, background 0.3s ease, transform 0.35s var(--ease-out);
}

.project-links a:first-child { border-color: var(--ink); background: var(--ink); color: #fff; }
.project-links a:hover { background: #fff; color: var(--ink); transform: translateY(-2px); }
.project-links a:first-child:hover { background: #1d2939; color: #fff; }
.project-links a span { transition: transform 0.4s var(--ease-out); }
.project-links a:hover span { transform: rotate(45deg); }

.coming-soon { color: var(--muted-light); font-size: 0.56rem; font-weight: 750; letter-spacing: 0.14em; }

.empty-state {
  display: grid;
  min-height: 280px;
  margin-top: 18px;
  place-items: center;
  align-content: center;
  gap: 9px;
  border: 1px dashed var(--line-strong);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.28);
  text-align: center;
}

.empty-state span { color: var(--muted-light); font-size: 0.56rem; font-weight: 750; letter-spacing: 0.16em; }
.empty-state p { margin: 0; color: var(--muted); font-size: 0.9rem; }

.page-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 28px 0 56px;
  border-top: 1px solid var(--line);
  color: var(--muted-light);
  font-size: 0.58rem;
  font-weight: 750;
  letter-spacing: 0.14em;
}

.page-footer a { color: var(--ink-soft); text-decoration: none; transition: color 0.3s ease; }
.page-footer a:hover { color: var(--accent); }
.page-footer a span { display: inline-block; margin-left: 6px; transition: transform 0.4s var(--ease-out); }
.page-footer a:hover span { transform: rotate(45deg); }

.project-list-move,
.project-list-enter-active,
.project-list-leave-active { transition: opacity 0.45s ease, transform 0.55s var(--ease-out); }

.project-list-enter-from,
.project-list-leave-to { opacity: 0; transform: translateY(20px) scale(0.985); }
.project-list-leave-active { position: absolute; }

@keyframes hero-in {
  from { opacity: 0; transform: translateY(20px); filter: blur(8px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}

@keyframes art-in {
  from { opacity: 0; transform: translateY(28px) scale(0.96); filter: blur(10px); }
  to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
}

@keyframes art-morph {
  from { border-radius: 42% 58% 38% 62% / 48% 42% 58% 52%; }
  to { border-radius: 55% 45% 58% 42% / 42% 54% 46% 58%; }
}

@keyframes ring-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(0.96); opacity: 0.72; }
  50% { transform: translate(-50%, -50%) scale(1.04); opacity: 1; }
}

@keyframes ring-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
@keyframes dot-float { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(12px, -16px); } }
@keyframes hint-line { 0% { transform: translateX(-100%); } 55%, 100% { transform: translateX(100%); } }

@media (pointer: coarse) { .project-card { transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .hero-copy,
  .hero-art,
  .art-shell,
  .art-orbit,
  .art-dot,
  .scroll-hint i::after { animation: none; }

  .project-card,
  .project-list-move,
  .project-list-enter-active,
  .project-list-leave-active,
  .visual-shape,
  .preview-monogram,
  .filter-btn,
  .project-links a { transition: none; }

  .project-card { transform: none; }
}

@media (max-width: 980px) {
  .hero { grid-template-columns: 1fr; min-height: auto; padding-bottom: 86px; }
  .hero-art { display: none; }
  .archive-head { align-items: flex-start; flex-direction: column; }
  .filters { justify-content: flex-start; }
  .projects-grid { grid-template-columns: 1fr; }
  .project-card--featured { grid-template-columns: 1fr; }
  .project-card--featured .project-preview { min-height: 320px; margin: 10px 10px 0; }
  .project-card--featured .project-body { padding: 28px 26px; }
}

@media (max-width: 768px) {
  .content { width: calc(100% - 32px); }
  .hero { padding: 112px 0 68px; gap: 0; }
  .hero h1 { font-size: clamp(3.25rem, 15vw, 4.8rem); }
  .hero p { margin-top: 23px; font-size: 0.92rem; line-height: 1.8; }
  .hero-meta { flex-wrap: wrap; gap: 15px; margin-top: 35px; }
  .scroll-hint { display: none; }
  .archive { padding: 8px 0 64px; }
  .archive-head { gap: 20px; margin-bottom: 22px; }
  .archive-title h2 { font-size: 3rem; }
  .filters { gap: 5px; }
  .filter-btn { padding: 8px 11px; font-size: 0.66rem; }
  .project-card { border-radius: 23px; }
  .project-preview,
  .project-card--featured .project-preview { min-height: 260px; margin: 8px 8px 0; border-radius: 18px; }
  .project-body,
  .project-card--featured .project-body { padding: 23px 20px 21px; }
  .project-card h3 { font-size: 2.7rem; }
  .project-description { margin-top: 16px; font-size: 0.84rem; }
  .preview-monogram { font-size: 7rem; }
  .project-links { padding-top: 22px; }
  .page-footer { align-items: flex-start; flex-direction: column; padding-bottom: 42px; }
}
</style>