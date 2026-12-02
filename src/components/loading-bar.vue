<template>
  <div class="loading-bar" :class="{ 'loading-bar--active': isLoading }" aria-hidden="true">
    <div class="loading-bar__inner"></div>
  </div>
</template>

<script setup lang="ts">
import { useLoading } from '@/composables/useLoading'

const { isLoading } = useLoading()
</script>

<style scoped>
.loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3000;
  height: 3px;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
  overflow: hidden;
}

.loading-bar--active {
  opacity: 1;
}

.loading-bar__inner {
  width: 35%;
  height: 100%;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(90deg, #4a90e2, #6c5ce7);
  animation: loading-slide 1.1s ease-in-out infinite;
}

@keyframes loading-slide {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(300%);
  }
}
</style>
