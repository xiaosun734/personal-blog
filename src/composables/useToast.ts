import { ref } from 'vue'

/**
 * 极简全局 Toast。
 *
 * 为什么不用组件内 props 传？
 * 因为 request.ts 是普通 TS 模块，拿不到组件实例。把提示状态放在模块顶层，
 * 任何地方 import 都能往同一个队列里塞消息，App.vue 里只挂一个 <ToastContainer />。
 */

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  type: ToastType
  message: string
}

const toasts = ref<ToastItem[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 0

export function removeToast(id: number) {
  const timer = timers.get(id)
  if (timer) {
    clearTimeout(timer)
    timers.delete(id)
  }
  toasts.value = toasts.value.filter(item => item.id !== id)
}

export function showToast(message: string, type: ToastType = 'info', duration = 3000) {
  if (!message) return

  // 同一条消息已经在屏幕上时不再重复弹（例如并发 3 个请求同时 500）
  const duplicated = toasts.value.some(item => item.type === type && item.message === message)
  if (duplicated) return

  const id = ++nextId
  toasts.value.push({ id, type, message })

  // duration <= 0 表示不自动关闭
  if (duration > 0) {
    timers.set(id, setTimeout(() => removeToast(id), duration))
  }
}

export const toast = {
  success: (message: string, duration = 3000) => showToast(message, 'success', duration),
  error: (message: string, duration = 4000) => showToast(message, 'error', duration),
  info: (message: string, duration = 3000) => showToast(message, 'info', duration)
}

export function useToast() {
  return { toasts, showToast, removeToast, toast }
}
