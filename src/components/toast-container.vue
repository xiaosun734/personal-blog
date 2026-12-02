<template>
  <Teleport to="body">
    <TransitionGroup name="toast" tag="div" class="toast-container">
      <div
        v-for="item in toasts"
        :key="item.id"
        class="toast"
        :class="`toast--${item.type}`"
        role="status"
      >
        <span class="toast__icon">{{ icons[item.type] }}</span>
        <span class="toast__message">{{ item.message }}</span>
        <button class="toast__close" type="button" aria-label="关闭提示" @click="removeToast(item.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<script setup lang="ts">
import { useToast, type ToastType } from '@/composables/useToast'

const { toasts, removeToast } = useToast()

const icons: Record<ToastType, string> = {
  success: '✓',
  error: '!',
  info: 'i'
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  left: 50%;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(420px, calc(100vw - 32px));
  transform: translateX(-50%);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 8px 28px rgba(20, 38, 63, 0.18);
  border: 1px solid #e2eaf4;
  color: #2f3a4b;
  font-size: 0.9rem;
  line-height: 1.5;
  pointer-events: auto;
}

.toast__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: #fff;
  font-size: 0.8rem;
  font-weight: 700;
}

.toast--success .toast__icon {
  background: #27ae60;
}

.toast--error .toast__icon {
  background: #e17055;
}

.toast--info .toast__icon {
  background: #4a90e2;
}

.toast__message {
  flex: 1;
  word-break: break-word;
}

.toast__close {
  flex-shrink: 0;
  border: none;
  background: none;
  color: #9aa9ba;
  font-size: 1.15rem;
  line-height: 1;
  cursor: pointer;
  padding: 0 2px;
  font-family: inherit;
}

.toast__close:hover {
  color: #5f7184;
}

/* 进出场动画 */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
