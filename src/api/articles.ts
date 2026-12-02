import { reactive } from 'vue'
import { ApiError, request } from '@/utils/request'
import type { Article } from '@/types/article'

export interface ArticleSummary {
  id: number
  title: string
  author: string
  desc: string
  date: string
  category: string
}

interface ArticlesState {
  summaries: ArticleSummary[]
  loading: boolean
  error: string | null
  fetched: boolean
}

/** 后端 /api/articles 的响应结构 */
interface ArticleListResponse {
  articles: ArticleSummary[]
}

interface ArticleDetailResponse {
  article: Article
}

const state = reactive<ArticlesState>({
  summaries: [],
  loading: false,
  error: null,
  fetched: false
})

let fetchPromise: Promise<void> | null = null

/** 获取文章列表（模块级缓存，整个 SPA 生命周期只请求一次） */
export async function fetchArticleSummaries(): Promise<ArticlesState> {
  if (state.fetched) return state

  // 已经有一个请求在飞：复用它，避免首页 + 分类组件同时挂载时发两次
  if (fetchPromise) {
    await fetchPromise
    return state
  }

  state.loading = true
  state.error = null

  fetchPromise = (async () => {
    try {
      const data = await request<ArticleListResponse>({
        url: '/articles',
        // 文章列表页自身有「加载失败 + 重试」UI，这里不再弹全局 toast，避免重复提示
        skipErrorToast: true
      })
      state.summaries = data.articles ?? []
      state.fetched = true
    } catch (error) {
      state.error = error instanceof Error ? error.message : '文章列表加载失败'
    } finally {
      state.loading = false
      fetchPromise = null
    }
  })()

  await fetchPromise
  return state
}

/** 获取单篇文章详情（含 HTML content） */
export async function fetchArticleById(id: number): Promise<Article | null> {
  try {
    const data = await request<ArticleDetailResponse>({
      url: '/articles',
      params: { id },
      // 404 由页面展示「文章不存在」；其它错误也由页面展示，所以关闭全局 toast
      skipErrorToast: true
    })
    return data.article ?? null
  } catch (error) {
    // 404 不是异常情况，是「这篇文章没了」，返回 null 让页面展示空状态
    if (error instanceof ApiError && error.status === 404) {
      return null
    }
    throw error
  }
}

/** 读取当前状态（不触发请求） */
export function getArticlesState(): Readonly<ArticlesState> {
  return state
}
