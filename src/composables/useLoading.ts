import { computed, ref } from 'vue'

/**
 * 全局 loading 计数器。
 *
 * 为什么是「计数」而不是布尔值？
 * 因为页面可能同时有多个请求：文章列表 + 评论 + 用户信息。
 * 如果只用 true/false，先回来的请求把 loading 关掉，后一个请求还在飞，
 * 进度条就提前消失了。用 count 可以做到「最后一个请求结束才隐藏」。
 */

const pendingCount = ref(0)

export function beginLoading() {
  pendingCount.value++
}

export function endLoading() {
  // 防御性写法：任何异常都不允许把计数减成负数
  pendingCount.value = Math.max(0, pendingCount.value - 1)
}

export function resetLoading() {
  pendingCount.value = 0
}

export function useLoading() {
  const isLoading = computed(() => pendingCount.value > 0)

  return { pendingCount, isLoading, beginLoading, endLoading, resetLoading }
}
