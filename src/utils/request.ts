import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import { clearAuth, getAccessToken } from './auth-store'
import { beginLoading, endLoading } from '@/composables/useLoading'
import { toast } from '@/composables/useToast'

/**
 * 请求层（整个前端唯一直接碰 axios 的地方）
 *
 * 分层关系：
 *
 *   组件 / api / composables
 *            │  只调用 request<T>()，不关心 token、错误提示、loading
 *            ▼
 *        request.ts  ── axios 实例 + 拦截器
 *            │
 *            ▼
 *      /api/*  (Vercel Serverless)
 *
 * 这样做的收益：
 * 1. token 只在一个地方加，不用每个 fetch 手写 Authorization；
 * 2. 错误提示只在一个地方弹，不会每个页面各写一套 try/catch；
 * 3. 401 只在一个地方处理，不会出现「这个页面退出了，那个页面还显示已登录」；
 * 4. loading 计数只在一个地方维护，多个并发请求也不会提前消失；
 * 5. 返回值类型由调用方用泛型指定，组件里拿到的就是业务数据本身。
 */

/* -------------------------------------------------------------------------- */
/* 1. 扩展 axios 的配置类型                                                     */
/* -------------------------------------------------------------------------- */

/**
 * axios 原本没有下面这些字段，用「模块增强」告诉 TypeScript：
 * 我们允许在单个请求上做个性化配置。
 *
 * 为什么需要？
 * - skipLoading：有些请求不想让顶部进度条闪一下（例如静默刷新）
 * - skipErrorToast：表单类请求要把错误显示在输入框下面，而不是再弹一个 toast
 * - skipAuth：登录/注册/找回密码是公开接口，不应该带旧 token
 * - skipAuthRedirect：主动退出登录时，即使 401 也不要再弹登录框
 */
declare module 'axios' {
  export interface AxiosRequestConfig {
    skipLoading?: boolean
    skipErrorToast?: boolean
    skipAuth?: boolean
    skipAuthRedirect?: boolean
  }

  export interface InternalAxiosRequestConfig {
    /** 内部标记：这个请求到底有没有让 loading 计数 +1 */
    __loadingTracked?: boolean
  }
}

/* -------------------------------------------------------------------------- */
/* 2. 统一错误对象                                                              */
/* -------------------------------------------------------------------------- */

interface ErrorBody {
  error?: string
  message?: string
  msg?: string
}

/**
 * 所有请求失败最终都会抛出 ApiError。
 *
 * 为什么不直接抛 axios 的 AxiosError？
 * 因为组件不应该知道 axios 的存在。组件只需要：
 *   e.message  -> 展示给用户看的中文
 *   e.status   -> 需要区分 404 / 401 时用
 *   e.data     -> 后端返回的原始 body（排查问题时用）
 */
export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/* -------------------------------------------------------------------------- */
/* 3. HTTP 状态码 -> 用户能看懂的中文                                             */
/* -------------------------------------------------------------------------- */

const STATUS_MESSAGE: Record<number, string> = {
  400: '请求参数有误',
  401: '登录已过期，请重新登录',
  403: '没有权限执行此操作',
  404: '请求的内容不存在',
  405: '请求方式不被允许',
  408: '请求超时，请稍后再试',
  409: '数据冲突，请刷新后重试',
  413: '上传内容过大',
  422: '提交的数据格式不正确',
  429: '操作太频繁，请稍后再试',
  500: '服务器开小差了，请稍后重试',
  502: '网关错误，请稍后重试',
  503: '服务暂时不可用，请稍后重试',
  504: '网关超时，请稍后重试'
}

/** 后端目前用 { error: '...' } 返回错误，这里兼容几种常见字段名 */
function pickServerMessage(data: unknown): string {
  if (!data || typeof data !== 'object') return ''
  const body = data as ErrorBody
  return body.error || body.message || body.msg || ''
}

/* -------------------------------------------------------------------------- */
/* 4. 创建 axios 实例                                                           */
/* -------------------------------------------------------------------------- */

const instance = axios.create({
  /**
   * baseURL：所有请求的公共前缀。
   * 开发时 /api 由 vite.config.ts 里的 localApiPlugin 接管；
   * 线上部署到 Vercel 时，api/ 目录会被自动映射成 /api/*。
   * 如果以后后端拆成独立域名，只需要改 .env 里的 VITE_API_BASE_URL，
   * 不用去每个请求里改 URL。
   */
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',

  /** 超时时间：10 秒还没响应就主动失败，避免用户对着转圈页面干等 */
  timeout: 10000,

  /** 默认发送 JSON。GET 请求没有 body，这个头不会造成影响 */
  headers: {
    'Content-Type': 'application/json'
  }
})

/* -------------------------------------------------------------------------- */
/* 5. 请求拦截器：发出去之前统一加工                                              */
/* -------------------------------------------------------------------------- */

instance.interceptors.request.use(
  config => {
    // ---- 5.1 注入 token ----
    // 登录/注册等公开接口传 skipAuth: true，避免把上一个账号的 token 带过去
    if (!config.skipAuth) {
      const token = getAccessToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }

    // ---- 5.2 全局 loading 计数 ----
    // 注意：必须在 config 上记一笔，否则响应阶段不知道这个请求有没有加过计数
    if (!config.skipLoading) {
      beginLoading()
      config.__loadingTracked = true
    }

    return config
  },
  error => {
    // 请求还没发出去就失败了（极少见），没有 config 可清理，直接抛
    return Promise.reject(error)
  }
)

/* -------------------------------------------------------------------------- */
/* 6. 401 处理：只清一次登录态，只通知一次 UI                                     */
/* -------------------------------------------------------------------------- */

type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null
let handlingUnauthorized = false

/**
 * 由 main.ts 注册「401 之后 UI 要做什么」。
 * request.ts 不直接 import useAuth，避免循环依赖：
 *   request.ts -> useAuth.ts -> request.ts
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
}

function handleUnauthorized() {
  // 并发请求可能同时 401，加锁保证只处理一次
  if (handlingUnauthorized) return
  handlingUnauthorized = true

  clearAuth()

  if (unauthorizedHandler) {
    unauthorizedHandler()
  } else {
    // 没注册处理器时的兜底：至少把用户带到首页（避免停在需要登录的页面）
    if (window.location.pathname !== '/') {
      window.location.href = '/'
    }
  }

  // 1 秒后解锁。足够覆盖同一批并发请求，又不会影响用户重新登录
  setTimeout(() => {
    handlingUnauthorized = false
  }, 1000)
}

/* -------------------------------------------------------------------------- */
/* 7. 响应拦截器：成功时解包，失败时统一翻译                                      */
/* -------------------------------------------------------------------------- */

instance.interceptors.response.use(
  response => {
    // ---- 7.1 请求成功，先归还 loading 计数 ----
    if (response.config.__loadingTracked) {
      endLoading()
    }

    /**
     * ---- 7.2 解包 ----
     * axios 默认返回的是 AxiosResponse：
     *   { data, status, statusText, headers, config, request }
     * 业务代码真正想要的只是 data。
     * 这里直接 return response.data，于是：
     *   const res = await request<{ articles: Article[] }>(...)
     * res 就是 { articles: [...] }，而不是 res.data.articles。
     */
    return response.data
  },
  (error: AxiosError<unknown>) => {
    // 主动取消的请求不是错误，不弹 toast
    if (axios.isCancel(error)) {
      return Promise.reject(error)
    }

    const config = error.config

    // ---- 7.3 失败也要归还 loading 计数，否则进度条永远不消失 ----
    if (config?.__loadingTracked) {
      endLoading()
    }

    const status = error.response?.status ?? 0
    const body = error.response?.data

    /**
     * ---- 7.4 生成给用户看的错误文案 ----
     * 优先级：
     * 1. 后端返回的中文错误（最具体）
     * 2. 本地状态码映射（后端没给 message 时）
     * 3. 网络层特殊错误（超时 / 断网）
     */
    let message = status === 404 ? STATUS_MESSAGE[404] : pickServerMessage(body)

    if (!message) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        message = '请求超时，请稍后再试'
      } else if (!error.response) {
        message = '网络连接失败，请检查网络'
      } else {
        message = STATUS_MESSAGE[status] || `请求失败（HTTP ${status}）`
      }
    }

    /**
     * ---- 7.5 401 特殊处理 ----
     * 只有「请求确实带了 token」才说明是登录态失效。
     * 登录接口输错密码也会返回 401，但它没有 token，
     * 不能因为用户输错一次密码就把整个应用踢回登录框。
     */
    const hadToken = Boolean(config?.headers?.Authorization)
    if (status === 401 && hadToken && !config?.skipAuthRedirect) {
      handleUnauthorized()
    }

    // ---- 7.6 统一 toast ----
    // 表单类请求可以传 skipErrorToast: true，自己把错误显示在表单下方
    if (!config?.skipErrorToast) {
      toast.error(message)
    }

    // 组件拿到的永远是 ApiError，而不是 axios 的内部错误对象
    return Promise.reject(new ApiError(message, status, body))
  }
)

/* -------------------------------------------------------------------------- */
/* 8. 泛型请求方法：调用方指定返回类型                                            */
/* -------------------------------------------------------------------------- */

/**
 * request<T> 的 T 是「响应体」的类型，不是 AxiosResponse 的类型。
 *
 * 用法：
 *   const data = await request<{ articles: Article[] }>({ url: '/articles' })
 *   data.articles // 有类型提示
 *
 * 为什么写 instance.request<T, T> 两个泛型？
 * axios 的签名是 request<T, R>：
 *   - T 描述 response.data 的类型
 *   - R 描述整个 request 返回值的类型
 * 因为响应拦截器已经把 AxiosResponse 替换成了 data，
 * 所以这里让 R 也等于 T，调用方才能直接拿到业务数据。
 */
export function request<T>(config: AxiosRequestConfig): Promise<T> {
  // 响应拦截器运行时已经把 AxiosResponse 换成了 data，
  // 但 axios 1.20 的类型定义无法对泛型 T 做这个条件判断，所以这里断言一次。
  return instance.request<T, T>(config) as unknown as Promise<T>
}

/** GET 快捷方法：参数放 config.params，axios 会自动拼 query string */
export function get<T>(url: string, config: AxiosRequestConfig = {}): Promise<T> {
  return request<T>({ ...config, url, method: 'GET' })
}

/** POST 快捷方法：第二个参数就是请求体 */
export function post<T>(url: string, data?: unknown, config: AxiosRequestConfig = {}): Promise<T> {
  return request<T>({ ...config, url, method: 'POST', data })
}

/** 需要取消请求、看响应头等高级场景时，可以直接用原始实例 */
export { instance as http }
