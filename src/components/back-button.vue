<template>
  <button class="back-button" aria-label="返回上一页" @click="goBack" :style="{ '--scroll-y': `${translateY}px` }">
    <span class="back-arrow">←</span>
  </button>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const translateY = ref(0)
const lastScrollTop = ref(0)
let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let rafId: number | null = null

const goBack = () => {
  router.back()
}

const handleScroll = () => {
  if (rafId !== null) return
  rafId = requestAnimationFrame(() => {
    rafId = null

    const scrollTop = window.pageYOffset || document.documentElement.scrollTop
    const scrollDelta = scrollTop - lastScrollTop.value

    translateY.value = Math.max(Math.min(translateY.value + scrollDelta * 0.2, 10), -10)

    lastScrollTop.value = scrollTop

    if (scrollTimeout) {
      clearTimeout(scrollTimeout)
    }

    scrollTimeout = setTimeout(() => {
      translateY.value = 0
    }, 150)
  })
}

onMounted(() => {
  lastScrollTop.value = window.pageYOffset || document.documentElement.scrollTop || 0
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (scrollTimeout) {
    clearTimeout(scrollTimeout)
  }
})
</script>

<style scoped>
.back-button {
  --scroll-y: 0px;
  position: fixed;
  bottom: 24px;
  left: 24px;
  z-index: 1000;
  display: flex;
  width: 46px;
  height: 46px;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 50%;
  background: rgba(248, 248, 245, 0.72);
  box-shadow:
    0 16px 38px rgba(28, 38, 62, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transform: translateY(var(--scroll-y));
  transition:
    transform 0.4s var(--ease-out),
    background 0.3s ease,
    box-shadow 0.4s ease;
  backdrop-filter: blur(18px) saturate(145%);
  -webkit-backdrop-filter: blur(18px) saturate(145%);
}

.back-button:hover {
  background: var(--ink);
  box-shadow: 0 20px 46px rgba(16, 24, 40, 0.2);
  transform: translateY(calc(var(--scroll-y) - 2px));
}

.back-arrow {
  color: var(--ink);
  font-size: 1.1rem;
  line-height: 1;
  transition:
    color 0.3s ease,
    transform 0.4s var(--ease-out);
}

.back-button:hover .back-arrow {
  color: #fff;
  transform: translateX(-2px);
}

@media (max-width: 768px) {
  .back-button {
    bottom: 14px;
    left: 14px;
    width: 40px;
    height: 40px;
  }

  .back-arrow {
    font-size: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .back-button,
  .back-arrow {
    transition: none;
  }
}
</style>
