<template>
  <div ref="rootEl" class="personal-homepage">
    <BackButton />
    <HeaderComponent />

    <main class="sections">
      <section
        class="section profile-section observe-section"
        data-section-id="profile"
        :class="sectionStates.profile"
      >
        <div class="container profile-layout">
          <div
            class="profile-card fade-item"
            style="--delay: 0.05s;"
            :class="{ hovered: isProfileHovered }"
            @mouseenter="showTagBoxes"
            @mouseleave="hideTagBoxes"
          >
            <span class="profile-badge">PROFILE / 01</span>
            <div class="profile-avatar">
              <img src="https://cdn.imgos.cn/vip/2026/04/13/69dc4e3878df1.jpg" alt="个人头像" />
            </div>
            <h1 class="profile-name">Sunn</h1>
            <p class="profile-desc">前端开发者 | 技术爱好者 | 生活记录者</p>
            <span class="profile-status"><i></i> AVAILABLE FOR IDEAS</span>
          </div>

          <div
            v-for="(tag, index) in tagBoxes"
            :key="index"
            class="tag-box"
            :class="{ show: showTags }"
            :style="{
              left: showTags ? tag.targetX : tag.x,
              top: showTags ? tag.targetY : tag.y,
              transitionDelay: `${index * 0.08}s`
            }"
          >
            {{ tag.label }}
          </div>
        </div>
      </section>

      <section
        class="section contact-section observe-section"
        data-section-id="contact"
        :class="sectionStates.contact"
      >
        <div class="container">
          <div class="section-heading fade-item" style="--delay: 0.05s;">
            <span class="section-kicker">GET IN TOUCH</span>
            <h2 class="section-title">联系方式</h2>
          </div>

          <div class="contact-cards">
            <div class="contact-card fade-item" style="--delay: 0.14s;">
              <div class="contact-icon">📧</div>
              <h3>邮箱</h3>
              <p>990853641@qq.com</p>
            </div>

            <div class="contact-card fade-item" style="--delay: 0.22s;">
              <div class="contact-icon">🐱</div>
              <h3>GitHub</h3>
              <p><a href="https://github.com/xiaosun734" target="_blank" rel="noreferrer">github.com/xiaosun734</a></p>
            </div>

            <div
              class="contact-card fade-item"
              style="--delay: 0.3s;"
              @mouseenter="showQRCode('qq')"
              @mousemove="moveQRCode"
              @mouseleave="hideQRCode"
            >
              <div class="contact-icon">🐧</div>
              <h3>QQ</h3>
              <p>990853641</p>
            </div>

            <div class="contact-card fade-item" style="--delay: 0.38s;">
              <div class="contact-icon">📱</div>
              <h3>电话（微信同号）</h3>
              <p>17380552618</p>
            </div>
          </div>

          <div
            v-if="showQR"
            class="qr-code-container"
            :style="{ left: `${qrPosition.x}px`, top: `${qrPosition.y}px` }"
          >
            <div class="qr-code">
              <img :src="qrCodeSrc" alt="二维码" />
              <p>{{ qrCodeTitle }}</p>
            </div>
          </div>
        </div>
      </section>

      <section
        class="section links-section observe-section"
        data-section-id="links"
        :class="sectionStates.links"
      >
        <div class="container">
          <div class="section-heading fade-item" style="--delay: 0.05s;">
            <span class="section-kicker">GOOD PLACES</span>
            <h2 class="section-title">友链</h2>
          </div>

          <div class="links-grid">
            <div
              v-for="(link, index) in friendLinks"
              :key="link.name"
              class="link-item fade-item"
              :style="{ '--delay': `${0.14 + index * 0.08}s` }"
            >
              <a :href="link.url" target="_blank" rel="noreferrer" :title="link.description">
                <span class="link-index">{{ String(index + 1).padStart(2, '0') }}</span>
                <div class="link-copy">
                  <h3>{{ link.name }}</h3>
                  <p>{{ link.description }}</p>
                </div>
                <span class="link-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import HeaderComponent from '../components/header-component.vue'
import BackButton from '../components/back-button.vue'
import { useSectionSnap } from '@/composables/useSectionSnap'

interface TagBox {
  label: string
  x: string
  y: string
  targetX: string
  targetY: string
}

interface FriendLink {
  name: string
  url: string
  description: string
}

// Root element ref for section snap
const rootEl = ref<HTMLElement | null>(null)

// Section snap (handles scroll + visibility + snap internally, snapDenominator=3)
const { sectionStates } = useSectionSnap(rootEl, ['profile', 'contact', 'links'], 3)

// QR code
const showQR = ref(false)
const qrPosition = ref({ x: 0, y: 0 })
const qrCodeSrc = ref('')
const qrCodeTitle = ref('')

// Friend links
const friendLinks: FriendLink[] = [
  {
    name: 'Vue.js',
    url: 'https://vuejs.org/',
    description: '渐进式 JavaScript 框架'
  },
  {
    name: 'React',
    url: 'https://react.dev/',
    description: '用于构建用户界面的 JavaScript 库'
  },
  {
    name: 'Node.js',
    url: 'https://nodejs.org/',
    description: '基于 Chrome V8 引擎的 JavaScript 运行时'
  },
  {
    name: 'GitHub',
    url: 'https://github.com/',
    description: '面向开源与私有项目的协作平台'
  },
  {
    name: 'MDN Web Docs',
    url: 'https://developer.mozilla.org/',
    description: '常用的 Web 开发技术文档'
  },
  {
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com/',
    description: '程序员问答社区'
  }
]

// Profile tag boxes
const showTags = ref(false)
const isProfileHovered = ref(false)
let hoverDebounceTimer: ReturnType<typeof setTimeout> | null = null

const tagBoxes: TagBox[] = [
  { label: '雅思托福没考', x: '50%', y: '50%', targetX: '10%', targetY: '30%' },
  { label: '国家级证件持有者', x: '50%', y: '50%', targetX: '80%', targetY: '40%' },
  { label: '华裔华人', x: '50%', y: '50%', targetX: '15%', targetY: '70%' },
  { label: '蜜雪冰城品鉴师', x: '50%', y: '50%', targetX: '75%', targetY: '60%' },
  { label: '诺贝尔奖观赛者', x: '50%', y: '50%', targetX: '45%', targetY: '0%' }
]

const showTagBoxes = () => {
  if (hoverDebounceTimer) {
    clearTimeout(hoverDebounceTimer)
  }

  hoverDebounceTimer = setTimeout(() => {
    showTags.value = true
    isProfileHovered.value = true
  }, 100)
}

const hideTagBoxes = () => {
  if (hoverDebounceTimer) {
    clearTimeout(hoverDebounceTimer)
  }

  hoverDebounceTimer = setTimeout(() => {
    showTags.value = false
    isProfileHovered.value = false
  }, 200)
}

const showQRCode = (type: string) => {
  showQR.value = true

  if (type === 'qq') {
    qrCodeSrc.value = 'https://cdn.imgos.cn/vip/2026/04/14/69ddb17876def.png'
    qrCodeTitle.value = 'QQ 二维码'
  }
}

const hideQRCode = () => {
  showQR.value = false
}

const moveQRCode = (event: MouseEvent) => {
  qrPosition.value.x = event.clientX + 10
  qrPosition.value.y = event.clientY + 10
}

// Cleanup
onBeforeUnmount(() => {
  if (hoverDebounceTimer) {
    clearTimeout(hoverDebounceTimer)
  }
})
</script>

<style scoped>
.personal-homepage {
  --section-fade-duration: 1.05s;
  --section-fade-distance: 54px;
  --section-fade-blur: 9px;
  position: relative;
  min-height: 100vh;
  color: var(--ink);
  background: transparent;
}

.section {
  display: flex;
  min-height: 100svh;
  align-items: center;
  padding: 148px 0 90px;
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
  transition:
    opacity var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    translate var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    filter var(--section-fade-duration) var(--ease-out) var(--delay, 0s);
  will-change: opacity, translate, filter;
}

.observe-section .profile-card.fade-item,
.observe-section .contact-card.fade-item,
.observe-section .link-item.fade-item {
  transition:
    opacity var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    translate var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    filter var(--section-fade-duration) var(--ease-out) var(--delay, 0s),
    transform 0.6s var(--ease-out),
    box-shadow 0.55s ease,
    border-color 0.4s ease;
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

.profile-layout {
  position: relative;
  display: flex;
  min-height: 530px;
  align-items: center;
  justify-content: center;
  perspective: 1200px;
}

.profile-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  overflow: hidden;
  padding: 44px 36px 32px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 34px;
  background:
    radial-gradient(circle at 80% 0%, rgba(141, 163, 255, 0.2), transparent 34%),
    rgba(255, 255, 255, 0.58);
  box-shadow:
    0 36px 90px rgba(28, 38, 62, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  text-align: center;
  backdrop-filter: blur(24px) saturate(145%);
  -webkit-backdrop-filter: blur(24px) saturate(145%);
}

.profile-card::before {
  content: '';
  position: absolute;
  top: -170px;
  right: -110px;
  width: 300px;
  height: 300px;
  border: 1px solid rgba(53, 87, 245, 0.13);
  border-radius: 50%;
  box-shadow:
    0 0 0 42px rgba(53, 87, 245, 0.035),
    0 0 0 88px rgba(34, 184, 167, 0.025);
  pointer-events: none;
}

.profile-card.hovered {
  border-color: rgba(53, 87, 245, 0.19);
  box-shadow:
    0 42px 100px rgba(28, 38, 62, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.96);
  transform: translateY(-5px) rotateX(1.2deg);
}

.profile-badge {
  position: absolute;
  top: 23px;
  right: 25px;
  color: var(--muted-light);
  font-size: 0.53rem;
  font-weight: 750;
  letter-spacing: 0.16em;
}

.profile-avatar {
  position: relative;
  width: 126px;
  height: 126px;
  margin: 0 auto 24px;
  border: 5px solid rgba(255, 255, 255, 0.82);
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 18px 38px rgba(29, 41, 67, 0.16);
}

.profile-avatar::before {
  content: '';
  position: absolute;
  inset: -12px;
  z-index: -1;
  border: 1px dashed rgba(53, 87, 245, 0.28);
  border-radius: 50%;
  animation: avatar-orbit 24s linear infinite;
}

.profile-avatar::after {
  content: '';
  position: absolute;
  top: 6px;
  right: 4px;
  width: 10px;
  height: 10px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 20px rgba(34, 184, 167, 0.8);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  object-position: right top;
  transition: transform 0.8s var(--ease-out);
}

.profile-card:hover .profile-avatar img {
  transform: scale(1.045);
}

.profile-name {
  margin: 0 0 7px;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 3.7rem;
  font-weight: 500;
  letter-spacing: -0.055em;
  line-height: 1;
}

.profile-desc {
  margin: 0;
  color: var(--muted);
  font-size: 0.82rem;
  letter-spacing: 0.02em;
}

.profile-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.36);
  color: var(--muted-light);
  font-size: 0.53rem;
  font-weight: 750;
  letter-spacing: 0.13em;
}

.profile-status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 5px rgba(34, 184, 167, 0.1);
}

.tag-box {
  position: absolute;
  z-index: 6;
  padding: 9px 14px;
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 999px;
  background: rgba(248, 248, 245, 0.74);
  color: var(--ink-soft);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0;
  transform: scale(0.8) translate(-50%, -50%);
  box-shadow: 0 14px 36px rgba(28, 38, 62, 0.1);
  pointer-events: none;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transition:
    left 0.65s var(--ease-out),
    top 0.65s var(--ease-out),
    opacity 0.25s ease,
    transform 0.55s var(--ease-out);
}

.tag-box.show {
  z-index: 15;
  opacity: 1;
  transform: scale(1) translate(-50%, -50%);
}

.section-heading {
  margin-bottom: 36px;
  text-align: center;
}

.section-kicker {
  display: block;
  margin-bottom: 8px;
  color: var(--accent);
  font-size: 0.62rem;
  font-weight: 750;
  letter-spacing: 0.18em;
}

.section-title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 5vw, 4.4rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.contact-cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
}

.contact-card {
  position: relative;
  overflow: hidden;
  padding: 26px 20px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 23px;
  background: rgba(255, 255, 255, 0.46);
  box-shadow: 0 16px 46px rgba(30, 42, 68, 0.06);
  text-align: center;
}

.contact-card::before {
  content: '';
  position: absolute;
  right: -45px;
  bottom: -60px;
  width: 140px;
  height: 140px;
  border: 1px solid rgba(53, 87, 245, 0.1);
  border-radius: 50%;
  box-shadow: 0 0 0 25px rgba(53, 87, 245, 0.025);
  transition: transform 0.7s var(--ease-out);
}

.contact-card:hover {
  z-index: 2;
  border-color: rgba(53, 87, 245, 0.18);
  box-shadow: 0 28px 64px rgba(30, 42, 68, 0.11);
  transform: translateY(-8px);
}

.contact-card:hover::before {
  transform: translate(-13px, -12px) scale(1.08);
}

.contact-icon {
  position: relative;
  display: grid;
  width: 48px;
  height: 48px;
  margin: 0 auto 18px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.52);
  font-size: 1.25rem;
  box-shadow: 0 10px 24px rgba(30, 42, 68, 0.07);
  transition: transform 0.5s var(--ease-out);
}

.contact-card:hover .contact-icon {
  transform: rotate(-6deg) scale(1.06);
}

.contact-card h3 {
  position: relative;
  margin: 0 0 7px;
  color: var(--ink);
  font-size: 0.92rem;
  font-weight: 650;
}

.contact-card p {
  position: relative;
  margin: 0;
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.6;
}

.contact-card a {
  color: var(--ink-soft);
  text-decoration: none;
  transition: color 0.3s ease;
}

.contact-card a:hover {
  color: var(--accent);
}

.qr-code-container {
  position: fixed;
  z-index: 1000;
  pointer-events: none;
}

.qr-code {
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 18px;
  background: rgba(251, 251, 249, 0.94);
  text-align: center;
  box-shadow: 0 24px 70px rgba(23, 33, 54, 0.18);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.qr-code img {
  display: block;
  width: 150px;
  height: 150px;
  margin-bottom: 8px;
  border-radius: 10px;
}

.qr-code p {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.68rem;
  font-weight: 650;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.link-item {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 21px;
  background: rgba(255, 255, 255, 0.44);
  box-shadow: 0 14px 42px rgba(30, 42, 68, 0.055);
}

.link-item a {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 34px;
  align-items: center;
  gap: 14px;
  padding: 20px;
  color: inherit;
  text-decoration: none;
}

.link-index {
  color: var(--muted-light);
  font-family: var(--font-display);
  font-size: 1.25rem;
  letter-spacing: -0.04em;
  transition: color 0.3s ease;
}

.link-copy {
  min-width: 0;
}

.link-item h3 {
  margin: 0 0 5px;
  color: var(--ink);
  font-size: 1rem;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.link-item p {
  margin: 0;
  color: var(--muted);
  font-size: 0.77rem;
  line-height: 1.5;
}

.link-arrow {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 50%;
  color: var(--ink-soft);
  transition:
    transform 0.45s var(--ease-out),
    background 0.3s ease,
    color 0.3s ease;
}

.link-item:hover {
  border-color: rgba(53, 87, 245, 0.17);
  background: rgba(255, 255, 255, 0.68);
  box-shadow: 0 26px 60px rgba(30, 42, 68, 0.1);
  transform: translateY(-5px);
}

.link-item:hover .link-index {
  color: var(--accent);
}

.link-item:hover .link-arrow {
  background: var(--ink);
  color: #fff;
  transform: rotate(45deg);
}

@keyframes avatar-orbit {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .observe-section .fade-item,
  .profile-card,
  .contact-card,
  .link-item,
  .tag-box,
  .profile-avatar img,
  .contact-icon {
    transition: none;
    animation: none;
  }

  .observe-section .fade-item {
    opacity: 1;
    translate: 0 0;
    filter: none;
  }
}

@media (max-width: 980px) {
  .contact-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .section {
    min-height: auto;
    padding: 124px 0 68px;
  }

  .profile-section {
    min-height: 100svh;
    padding-top: 104px;
  }

  .container {
    padding: 0 18px;
  }

  .profile-layout {
    min-height: 430px;
  }

  .profile-card {
    max-width: 350px;
    padding: 38px 24px 28px;
    border-radius: 28px;
  }

  .profile-badge {
    top: 20px;
    right: 20px;
  }

  .profile-avatar {
    width: 108px;
    height: 108px;
  }

  .profile-name {
    font-size: 3.2rem;
  }

  .tag-box {
    font-size: 0.62rem;
  }

  .section-heading {
    margin-bottom: 28px;
  }

  .section-title {
    font-size: 2.9rem;
  }

  .contact-cards,
  .links-grid {
    grid-template-columns: 1fr;
  }

  .contact-card {
    padding: 21px 18px;
  }

  .contact-icon {
    width: 44px;
    height: 44px;
    margin-bottom: 14px;
  }

  .link-item a {
    grid-template-columns: 34px minmax(0, 1fr) 30px;
    gap: 11px;
    padding: 17px;
  }

  .link-index {
    font-size: 1.05rem;
  }

  .link-arrow {
    width: 29px;
    height: 29px;
    font-size: 0.8rem;
  }
}
</style>
