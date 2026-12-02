<template>
  <div ref="shellEl" class="app-shell">
    <div class="ambient-canvas" aria-hidden="true">
      <span class="ambient-orb ambient-orb--cobalt"></span>
      <span class="ambient-orb ambient-orb--mint"></span>
      <span class="ambient-orb ambient-orb--peach"></span>
      <span class="ambient-grid"></span>
      <span class="ambient-pointer"></span>
    </div>

    <!-- 顶部全局进度条：由 request.ts 里的 loading 计数驱动 -->
    <LoadingBar />

    <div class="route-stage">
      <router-view v-slot="{ Component, route }">
        <Transition name="page-shift" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </router-view>
    </div>

    <AuthModal
      :visible="authModalVisible"
      @close="closeAuthModal"
    />

    <!-- 全局提示：任何模块都可以 import { toast } 往这里塞消息 -->
    <ToastContainer />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import AuthModal from '@/components/auth-modal.vue'
import ToastContainer from '@/components/toast-container.vue'
import LoadingBar from '@/components/loading-bar.vue'

const { authModalVisible, closeAuthModal } = useAuth()
const shellEl = ref<HTMLElement | null>(null)

let pointerFrame = 0
let pointerX = 0
let pointerY = 0

function handlePointerMove(event: PointerEvent) {
  pointerX = event.clientX
  pointerY = event.clientY

  if (pointerFrame) return

  pointerFrame = requestAnimationFrame(() => {
    shellEl.value?.style.setProperty('--pointer-x', `${pointerX}px`)
    shellEl.value?.style.setProperty('--pointer-y', `${pointerY}px`)
    pointerFrame = 0
  })
}

onMounted(() => {
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', handlePointerMove)
  if (pointerFrame) cancelAnimationFrame(pointerFrame)
})
</script>

<style>
:root {
  --font-sans: "Avenir Next", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --font-display: "Cormorant Garamond", "Times New Roman", "Songti SC", "STSong", serif;
  --ink: #101828;
  --ink-soft: #344054;
  --muted: #667085;
  --muted-light: #98a2b3;
  --paper: #f4f3ef;
  --surface: rgba(255, 255, 255, 0.66);
  --surface-strong: rgba(255, 255, 255, 0.86);
  --line: rgba(16, 24, 40, 0.1);
  --line-strong: rgba(16, 24, 40, 0.16);
  --accent: #3557f5;
  --accent-soft: #89a2ff;
  --mint: #22b8a7;
  --peach: #ff8a6b;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --shadow-soft: 0 24px 70px rgba(26, 35, 58, 0.08);
  --shadow-card: 0 30px 80px rgba(29, 41, 67, 0.11);
  font-family: var(--font-sans);
  color: var(--ink);
  background: var(--paper);
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  min-width: 320px;
  background: var(--paper);
}

body {
  min-width: 320px;
  margin: 0;
  overflow-x: hidden;
  background: var(--paper);
}

#app {
  min-height: 100vh;
  margin: 0;
  color: var(--ink);
}

button,
input,
textarea,
select {
  font: inherit;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

a {
  color: inherit;
}

::selection {
  color: #fff;
  background: rgba(53, 87, 245, 0.82);
}

:focus-visible {
  outline: 2px solid rgba(53, 87, 245, 0.72);
  outline-offset: 4px;
}

::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 999px;
  background: rgba(52, 64, 84, 0.28);
  background-clip: padding-box;
}

.app-shell {
  --pointer-x: 50vw;
  --pointer-y: 32vh;
  position: relative;
  min-height: 100vh;
  isolation: isolate;
  overflow: clip;
}

.ambient-canvas {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(circle at 12% 18%, rgba(255, 255, 255, 0.95), transparent 32%),
    linear-gradient(135deg, #f7f5f0 0%, #f3f2ef 48%, #eef2f6 100%);
}

.ambient-orb {
  position: absolute;
  display: block;
  border-radius: 50%;
  filter: blur(12px);
  opacity: 0.62;
  will-change: transform;
}

.ambient-orb--cobalt {
  top: -22vw;
  left: 48%;
  width: 58vw;
  height: 58vw;
  background: radial-gradient(circle, rgba(105, 132, 255, 0.26), rgba(105, 132, 255, 0) 68%);
  animation: ambient-drift-a 22s ease-in-out infinite alternate;
}

.ambient-orb--mint {
  top: 34%;
  left: -18vw;
  width: 46vw;
  height: 46vw;
  background: radial-gradient(circle, rgba(74, 211, 190, 0.2), rgba(74, 211, 190, 0) 68%);
  animation: ambient-drift-b 26s ease-in-out infinite alternate;
}

.ambient-orb--peach {
  right: -16vw;
  bottom: -20vw;
  width: 48vw;
  height: 48vw;
  background: radial-gradient(circle, rgba(255, 147, 116, 0.17), rgba(255, 147, 116, 0) 70%);
  animation: ambient-drift-c 24s ease-in-out infinite alternate;
}

.ambient-grid {
  position: absolute;
  inset: 0;
  opacity: 0.26;
  background-image:
    linear-gradient(rgba(16, 24, 40, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(16, 24, 40, 0.035) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(circle at 50% 28%, #000 0%, transparent 68%);
}

.ambient-pointer {
  position: absolute;
  inset: 0;
  opacity: 0.75;
  background: radial-gradient(
    440px circle at var(--pointer-x) var(--pointer-y),
    rgba(80, 111, 255, 0.11),
    rgba(103, 183, 255, 0.035) 38%,
    transparent 72%
  );
  transition: opacity 0.5s ease;
}

.route-stage {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}

.page-shift-enter-active {
  transition:
    opacity 0.5s ease,
    transform 0.78s var(--ease-out),
    filter 0.7s var(--ease-out);
}

.page-shift-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.28s ease,
    filter 0.24s ease;
}

.page-shift-enter-from {
  opacity: 0;
  filter: blur(8px);
  transform: translate3d(0, 18px, 0) scale(0.995);
}

.page-shift-leave-to {
  opacity: 0;
  filter: blur(5px);
  transform: translate3d(0, -8px, 0) scale(1.004);
}

@keyframes ambient-drift-a {
  from { transform: translate3d(-4%, -2%, 0) scale(1); }
  to { transform: translate3d(7%, 6%, 0) scale(1.08); }
}

@keyframes ambient-drift-b {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to { transform: translate3d(12%, -7%, 0) scale(1.12); }
}

@keyframes ambient-drift-c {
  from { transform: translate3d(0, 0, 0) scale(1); }
  to { transform: translate3d(-9%, -8%, 0) scale(1.06); }
}

@media (pointer: coarse) {
  .ambient-pointer {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .ambient-orb {
    animation: none;
  }

  .ambient-pointer {
    display: none;
  }

  .page-shift-enter-active,
  .page-shift-leave-active {
    transition: opacity 0.15s ease;
  }

  .page-shift-enter-from,
  .page-shift-leave-to {
    filter: none;
    transform: none;
  }
}
</style>