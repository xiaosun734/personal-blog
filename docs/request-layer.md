# 博客请求层重写讲解

> 对应整改路线 4.3：axios 实例、请求/响应拦截器、泛型 `request<T>`、统一错误处理。
>
> 这份文档按「你的项目原来长什么样 → 为什么要改 → 新代码逐行讲 → 怎么自测 → 面试怎么讲」的顺序写。
> 建议先通读一遍，然后关掉文档，自己从空文件重写一次。

---

## 0. 先回答你最关心的三个问题

### 0.1 请求代码原来在哪些文件里？

改造前，这个博客没有「请求层」，每个页面各写各的 `fetch`。一共 4 个文件、9 处请求：

| 文件 | 做什么请求 | 原来的写法 |
| --- | --- | --- |
| `src/api/articles.ts` | 文章列表、文章详情 | `fetch('/api/articles')`、`fetch('/api/articles?id=...')` |
| `src/utils/comment-store.ts` | 拉评论 | `fetch('/api/comments?articleId=...')` |
| `src/composables/useAuth.ts` | 登录、注册、登出、忘记密码、重置密码 | 5 处 `fetch('/api/auth', { method: 'POST', ... })` |
| `src/components/comment-section.vue` | 发评论 | `fetch('/api/comments', { method: 'POST', headers: { Authorization: ... } })` |

所以你之前在项目里搜不到 `request`、`axios`，是因为**它根本不存在**。这不是你漏看了，是项目一开始就没做这一层。

### 0.2 请求层到底有什么用？

一句话：**把所有请求都要做的脏活累活，从每个页面里抽出来，集中到一个文件里做一次。**

没有请求层时，每发一个请求，你都要重复做这些事：

```ts
const token = getAccessToken()
const res = await fetch('/api/comments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  },
  body: JSON.stringify(data)
})
if (!res.ok) {
  const err = await res.json().catch(() => ({}))
  alert(err.error || '请求失败')
  return
}
const json = await res.json()
// 这里才是真正的业务数据
```

9 个请求就要写 9 遍「加 token、判断 `res.ok`、解析错误、`res.json()`」。
只要有一处忘了判断 `res.ok`，或者 token 的拼接方式写错，就会出 bug。

有了请求层之后，页面只写：

```ts
const data = await request<{ comments: Comment[] }>({
  url: '/comments',
  params: { articleId }
})
```

token、错误提示、loading、401 都由请求层统一处理。

可以把它想成**快递总站**：以前每个部门自己开车去送货（每个页面自己 `fetch`），现在都把包裹交给总站，总站统一贴单、统一处理退件。

### 0.3 改造后新增了哪些文件？

```
src/
├── utils/
│   ├── request.ts          ← 核心：axios 实例 + 拦截器 + request<T>
│   ├── auth-store.ts       ← 登录态唯一数据源（token / user）
│   └── comment-store.ts    ← 评论业务 API（已改用 request）
├── composables/
│   ├── useAuth.ts          ← 认证业务 API（已改用 request）
│   ├── useLoading.ts       ← 全局 loading 计数器
│   └── useToast.ts         ← 全局 toast 队列
├── components/
│   ├── loading-bar.vue     ← 顶部进度条
│   └── toast-container.vue ← 右上/顶部提示框
├── api/
│   └── articles.ts         ← 文章业务 API（已改用 request）
├── App.vue                 ← 挂载 LoadingBar / ToastContainer
└── main.ts                 ← 注册 401 之后要做什么
```

**只有 `src/utils/request.ts` 里出现 `axios`。** 其他任何文件都不应该直接 import axios，也不应该再直接 `fetch('/api/...')`。

这是请求层是否成功的判断标准：**换掉 axios 或换掉后端域名时，只需要改 `request.ts` 一个文件。**

---

## 1. 一个请求的完整链路

以「文章页加载评论」为例：

```
CommentSection 组件
  │  getComments(articleId)
  ▼
comment-store.ts
  │  request<{ comments: Comment[] }>({ url: '/comments', params: { articleId } })
  ▼
request.ts
  │  ① 请求拦截器：从 auth-store 取 token，塞进 Authorization
  │  ② 请求拦截器：loading 计数 +1
  ▼
axios 实例（baseURL = '/api'，timeout = 10s）
  │  GET /api/comments?articleId=1
  ▼
Vercel Serverless（api/comments.ts）→ Supabase
  │
  ├── 200 { comments: [...] }
  │      ▼
  │   响应拦截器：loading 计数 -1；return response.data
  │      ▼
  │   request<T> 返回 { comments: [...] }
  │      ▼
  │   组件拿到业务数据
  │
  └── 401 { error: '登录已过期，请重新登录' }
         ▼
      响应拦截器：
        - loading 计数 -1
        - 判断「请求带没带 token」
        - 带了 → 清空登录态 + 打开登录弹窗
        - 没带 → 只是登录接口密码错了，不踢人
        - 统一 toast
        - 抛出 ApiError
         ▼
      组件 catch 到 ApiError（需要表单内提示时）
```

这里有个关键点：**组件层不需要知道 HTTP 状态码、不需要知道 axios、不需要知道 token 存在哪。** 它只需要知道 `request<T>` 返回什么类型，失败时 `catch` 到一个有 `message` 的 `ApiError`。

---

## 2. `request.ts` 逐段讲解

文件位置：`src/utils/request.ts`

### 2.1 扩展 axios 的配置类型

```ts
declare module 'axios' {
  export interface AxiosRequestConfig {
    skipLoading?: boolean
    skipErrorToast?: boolean
    skipAuth?: boolean
    skipAuthRedirect?: boolean
  }

  export interface InternalAxiosRequestConfig {
    __loadingTracked?: boolean
  }
}
```

**为什么这样写？**

axios 默认只认识 `url`、`method`、`params`、`data`、`headers` 这些字段。我们想在单个请求上传一些「业务开关」，比如：

```ts
request({ url: '/auth', method: 'POST', skipAuth: true })
```

TypeScript 会报错：`skipAuth` 不在 `AxiosRequestConfig` 里。
`declare module 'axios'` 叫**模块增强**，作用是「在 axios 已有的类型上追加字段」，而不是重新定义 axios。

四个开关分别解决什么问题：

| 开关 | 使用场景 | 不加会怎样 |
| --- | --- | --- |
| `skipAuth` | 登录、注册、忘记密码 | 会把上一个账号的旧 token 带到登录接口 |
| `skipLoading` | 静默刷新、埋点上报 | 顶部进度条会无意义地闪一下 |
| `skipErrorToast` | 登录弹窗、评论表单 | 表单下面已经有红字了，还弹一个 toast，重复打扰 |
| `skipAuthRedirect` | 主动退出登录 | 退出时服务端返回 401，又给你弹登录框 |

`__loadingTracked` 不一样，它是**内部标记**，只给拦截器自己看：请求阶段加了 loading 计数，响应阶段才知道要不要减。

### 2.2 统一错误对象 `ApiError`

```ts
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
```

**为什么不直接抛 axios 的 `AxiosError`？**

因为组件不应该依赖 axios。假设半年后你把 axios 换成 `ky` 或者原生 `fetch`，如果组件里写的是：

```ts
if (error.response.status === 404) { ... }
```

那所有组件都要改。现在组件只认 `ApiError`：

```ts
if (error instanceof ApiError && error.status === 404) { ... }
```

请求层内部换实现，组件不受影响。这就是「分层」的意义。

`status` 是 HTTP 状态码；`data` 保留后端原始响应体，排查问题时可以 `console.log(error.data)`。

### 2.3 HTTP 状态码 → 中文文案

```ts
const STATUS_MESSAGE: Record<number, string> = {
  400: '请求参数有误',
  401: '登录已过期，请重新登录',
  403: '没有权限执行此操作',
  404: '请求的内容不存在',
  409: '数据冲突，请刷新后重试',
  500: '服务器开小差了，请稍后重试'
  // ...
}
```

**为什么需要这张表？**

后端不一定每次都给用户能看懂的话。比如 Supabase 报错、网关报错、Nginx 返回 HTML，前端不能把英文或 HTML 直接弹给用户。这张表是**兜底文案**。

真正的优先级在响应拦截器里：

1. 后端 `{ error: '...' }` 里给的中文（最具体）
2. `STATUS_MESSAGE[status]`（后端没给时兜底）
3. 网络层特殊错误（超时、断网）

### 2.4 创建 axios 实例

```ts
const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})
```

**为什么用 `axios.create`，不直接 `axios.get`？**

`axios.create` 创建的是一个「预配置好的实例」。`baseURL`、`timeout`、默认 headers 只写一次，后面所有请求都继承。

**`baseURL` 为什么是 `/api`？**

你的后端接口在 `api/` 目录：

```
api/articles.ts  →  /api/articles
api/comments.ts  →  /api/comments
api/auth.ts      →  /api/auth
```

所以业务代码里写 `url: '/articles'`，axios 会自动拼成 `/api/articles`。
如果以后后端拆到 `https://api.example.com`，只需要在 `.env` 里写：

```
VITE_API_BASE_URL=https://api.example.com
```

所有请求自动切换，不用改业务代码。注意 Vite 只有 `VITE_` 开头的环境变量才会暴露给浏览器。

**`timeout: 10000` 为什么必须加？**

浏览器默认的请求可以挂很久。后端如果卡住，用户会一直看转圈。10 秒主动失败，至少能给出「请求超时」的提示。
这个值不是越小越好：文章详情可能包含大段 HTML，网络差的时候 3 秒不够；10 秒是体验和容错的折中。

### 2.5 请求拦截器：注入 token

```ts
instance.interceptors.request.use(config => {
  if (!config.skipAuth) {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  if (!config.skipLoading) {
    beginLoading()
    config.__loadingTracked = true
  }

  return config
})
```

**为什么拦截器要 `return config`？**

拦截器是「流水线」。你不返回 config，axios 就拿不到这次请求的配置，请求会直接失败。这是新手最常犯的错。

**为什么 token 从 `auth-store.ts` 取，而不是从 `useAuth()` 取？**

这是整个项目最容易踩坑的地方，单独解释：

```
如果 request.ts 直接 import useAuth.ts：
  request.ts  →  useAuth.ts
  useAuth.ts  →  request.ts   （因为登录也要发请求）
  形成循环依赖 ❌
```

循环依赖在开发时可能「碰巧能跑」，但上线后容易出现 `undefined`、模块初始化顺序错乱，很难排查。

正确做法是把「登录态数据」抽到一个不依赖 axios 的文件：

```
request.ts ─┐
            ├─→ auth-store.ts  ✅
useAuth.ts ─┘
```

`auth-store.ts` 只做三件事：读写 localStorage、保存当前用户、提供 `getAccessToken()`。它不 import axios，也不 import useAuth，所以谁都可以安全引用。

**为什么登录接口要 `skipAuth: true`？**

假设用户已经登录，token 存在 localStorage。现在他打开登录弹窗，想换一个账号：

- 不加 `skipAuth`：请求会带上旧 token；
- 如果新密码输错，后端返回 401；
- 响应拦截器看到「401 + 带了 token」，会误判为「登录过期」，把用户踢下线。

所以公开接口必须明确告诉请求层：**这次不要带 token。**

### 2.6 请求拦截器：loading 计数

```ts
if (!config.skipLoading) {
  beginLoading()
  config.__loadingTracked = true
}
```

**为什么是计数，不是布尔值？**

假设首页同时发 3 个请求：文章列表、评论、用户信息。

用布尔值：

```
请求 A 开始 → loading = true
请求 B 开始 → loading = true
请求 A 结束 → loading = false   ← 错了，B 还在飞
请求 B 结束 → loading = false
```

进度条会在 B 还没回来时就消失。

用计数器：

```
A 开始 → count = 1
B 开始 → count = 2
A 结束 → count = 1   （仍然 > 0，继续显示）
B 结束 → count = 0   （隐藏）
```

`useLoading.ts` 里还做了防御：

```ts
export function endLoading() {
  pendingCount.value = Math.max(0, pendingCount.value - 1)
}
```

任何异常都不允许把计数减成负数，否则后续所有请求的 loading 都会算错。

**为什么要记 `__loadingTracked`？**

因为响应阶段需要知道「这个请求到底有没有加过计数」。如果请求配置里 `skipLoading: true`，响应阶段却无脑 `endLoading()`，计数就会变成负数。虽然 `Math.max` 兜住了，但逻辑上是错的。

### 2.7 401 处理：注册回调，打破循环依赖

```ts
type UnauthorizedHandler = () => void

let unauthorizedHandler: UnauthorizedHandler | null = null
let handlingUnauthorized = false

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
}

function handleUnauthorized() {
  if (handlingUnauthorized) return
  handlingUnauthorized = true

  clearAuth()
  unauthorizedHandler?.()

  setTimeout(() => {
    handlingUnauthorized = false
  }, 1000)
}
```

**为什么用「注册回调」，而不是在 request.ts 里直接 `router.push('/login')`？**

两个原因：

1. **避免循环依赖**：request.ts 不能 import useAuth.ts（原因见 2.5）。
2. **职责分离**：请求层只负责「发现 401、清空登录态」，至于 UI 是弹窗、跳页面、还是 toast，应该由应用入口决定。

`main.ts` 里注册：

```ts
const { openAuthModal } = useAuth()

setUnauthorizedHandler(() => {
  openAuthModal('login')
})
```

**为什么这个博客不是「跳 /login」？**

因为你的项目没有 `/login` 路由，登录是一个全局弹窗（`AuthModal` 挂在 `App.vue` 里）。
所以「401 跳登录」在这里的等价实现是：**清空登录态 + 打开登录弹窗**。

如果以后你加了 `/login` 页面，只需要把 `main.ts` 里的回调改成：

```ts
setUnauthorizedHandler(() => {
  router.push({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
})
```

请求层一行都不用改。这就是回调的价值。

**为什么要加 `handlingUnauthorized` 锁？**

页面可能同时发 3 个请求，token 过期时 3 个都返回 401。如果不加锁：

- `clearAuth()` 执行 3 次（问题不大）；
- 登录弹窗被打开 3 次；
- toast 弹 3 条（`useToast` 里有去重，但不同请求可能文案不同）。

加锁后，1 秒内只处理一次。1 秒足够覆盖同一批并发请求，又不会影响用户重新登录。

### 2.8 响应拦截器：成功时解包

```ts
instance.interceptors.response.use(
  response => {
    if (response.config.__loadingTracked) {
      endLoading()
    }
    return response.data
  },
  // ...
)
```

**axios 默认返回什么？**

```ts
{
  data: { articles: [...] },  // 后端真正的响应体
  status: 200,
  statusText: 'OK',
  headers: { ... },
  config: { ... },
  request: XMLHttpRequest { ... }
}
```

业务代码 99% 只想要 `data`。如果不解包，每个请求都要写：

```ts
const res = await request(...)
const data = res.data
```

9 个请求写 9 次。在拦截器里 `return response.data`，业务代码就直接拿到响应体。

**注意「解包」有两层含义，不要混淆：**

1. **axios 的外壳**：`AxiosResponse.data` → 这一层我们在拦截器里去掉了。
2. **后端的业务信封**：比如 `{ code: 0, data: {...}, message: 'ok' }` → 你的后端目前**没有**这种信封，它直接返回 `{ articles }`、`{ article }`、`{ comments }`、`{ error }`。

所以这个项目的 `request<T>` 里的 `T` 指的是「后端响应体的类型」，例如：

```ts
request<{ articles: ArticleSummary[] }>({ url: '/articles' })
```

如果以后后端改成 `{ code, data, message }` 信封，只需要在成功拦截器里再加一段：

```ts
const body = response.data
if (body.code !== 0) {
  toast.error(body.message)
  return Promise.reject(new ApiError(body.message, response.status, body))
}
return body.data
```

**但不要现在加。** 后端没有的东西，提前抽象只会增加理解成本。

### 2.9 响应拦截器：失败时统一翻译

```ts
(error: AxiosError<unknown>) => {
  if (axios.isCancel(error)) {
    return Promise.reject(error)
  }

  const config = error.config

  if (config?.__loadingTracked) {
    endLoading()
  }

  const status = error.response?.status ?? 0
  const body = error.response?.data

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

  const hadToken = Boolean(config?.headers?.Authorization)
  if (status === 401 && hadToken && !config?.skipAuthRedirect) {
    handleUnauthorized()
  }

  if (!config?.skipErrorToast) {
    toast.error(message)
  }

  return Promise.reject(new ApiError(message, status, body))
}
```

逐行解释：

**① `axios.isCancel(error)`**

如果请求是被主动取消的（比如组件卸载时 `AbortController.abort()`），这不是错误，不应该弹 toast。直接原样抛出去，让调用方自己判断。

**② `if (config?.__loadingTracked) endLoading()`**

失败也要归还计数。这是 loading 最容易漏的地方：只写了成功分支，结果一报错进度条永远不消失。

**③ `const status = error.response?.status ?? 0`**

- 有响应：`error.response.status` 是 400/401/500 等；
- 没响应（断网、DNS 失败、超时）：`error.response` 是 `undefined`，用 `0` 表示「没拿到 HTTP 响应」。

**④ 错误文案的优先级**

```ts
let message = status === 404 ? STATUS_MESSAGE[404] : pickServerMessage(body)
```

为什么 404 特殊处理？
因为你的后端 404 返回的是英文 `{ error: 'Article not found' }`。直接弹给用户不合适，所以 404 统一用中文「请求的内容不存在」。其他状态码优先用后端给的中文（比如「邮箱或密码错误」「请先登录后再评论」）。

然后才是网络层兜底：

- `ECONNABORTED` / `ETIMEDOUT` → 超时
- `!error.response` → 断网
- 其他 → 状态码映射表

**⑤ `hadToken` 判断（面试重点）**

```ts
const hadToken = Boolean(config?.headers?.Authorization)
if (status === 401 && hadToken && !config?.skipAuthRedirect) {
  handleUnauthorized()
}
```

401 有两种完全不同的含义：

| 场景 | 请求带 token？ | 正确处理 |
| --- | --- | --- |
| 登录时密码输错 | ❌ | 只在表单里提示「邮箱或密码错误」，不能踢人 |
| 已登录，token 过期 | ✅ | 清空登录态 + 打开登录弹窗 |
| 主动退出登录时 401 | ✅ | 不用管，本地本来就要退出（`skipAuthRedirect`） |

如果所有 401 都无脑跳登录，用户在大半夜输错一次密码，会被「登录过期」的弹窗吓一跳。

**⑥ `if (!config?.skipErrorToast) toast.error(message)`**

默认所有错误都弹 toast。但表单类请求可以关掉：

```ts
request({
  url: '/auth',
  method: 'POST',
  data: { action: 'login', email, password },
  skipAuth: true,
  skipErrorToast: true   // 登录弹窗里已有红字提示
})
```

**⑦ `return Promise.reject(new ApiError(...))`**

把 axios 的 `AxiosError` 翻译成项目自己的 `ApiError`。组件 `catch` 到的东西永远是统一的。

### 2.10 泛型 `request<T>`

```ts
export function request<T>(config: AxiosRequestConfig): Promise<T> {
  return instance.request<T, T>(config) as unknown as Promise<T>
}
```

**`<T>` 是什么？**

`T` 是**响应体的类型**，由调用方决定：

```ts
interface ArticleListResponse {
  articles: ArticleSummary[]
}

const data = await request<ArticleListResponse>({ url: '/articles' })
// data.articles 有完整的类型提示
```

如果写错：

```ts
const data = await request<{ articles: string[] }>({ url: '/articles' })
data.articles[0].toUpperCase() // 编译能过，运行时可能报错
```

所以 `T` 不是「随便写个 any 糊弄 TypeScript」，而是你对后端契约的声明。类型写对了，重构时编辑器才能帮你。

**为什么是 `instance.request<T, T>` 两个泛型？**

axios 的签名大致是：

```ts
request<T, R>(config): Promise<R>
// T：response.data 的类型
// R：整个 request 返回值的类型
```

正常情况下 `R` 是 `AxiosResponse<T>`。但我们的响应拦截器已经把外壳拆了，运行时返回的就是 `data`。所以让 `R` 也等于 `T`。

**为什么还要 `as unknown as Promise<T>`？**

axios 1.20 的类型定义里有一个条件类型：

```ts
type AxiosResponseResult<T, R, ...> = R extends AxiosResponse ? AxiosResponse<T> : R
```

当 `T` 是泛型参数时，TypeScript 无法确定 `R extends AxiosResponse` 是否成立，于是推断失败。这是类型系统的限制，不是运行时问题。断言一次并写注释，比把整个项目降级成 `any` 好。

### 2.11 快捷方法

```ts
export function get<T>(url: string, config: AxiosRequestConfig = {}): Promise<T> {
  return request<T>({ ...config, url, method: 'GET' })
}

export function post<T>(url: string, data?: unknown, config: AxiosRequestConfig = {}): Promise<T> {
  return request<T>({ ...config, url, method: 'POST', data })
}
```

**为什么还要 `get/post`？**

`request` 是万能方法，但写起来啰嗦。常用场景给个快捷方式：

```ts
// 之前
request<{ comments: Comment[] }>({ url: '/comments', params: { articleId } })

// 之后
get<{ comments: Comment[] }>('/comments', { params: { articleId } })
```

注意 `{ ...config, url, method }` 的顺序：后面的 `url`、`method` 会覆盖 config 里的同名字段。这是故意的——快捷方法不应该被调用方用 config 改掉方法。

---

## 3. 登录态为什么单独抽 `auth-store.ts`

文件位置：`src/utils/auth-store.ts`

它负责：

```ts
export const currentUser = ref<User | null>(...)
export const currentSession = ref<Session | null>(...)
export const isAuthenticated = computed(() => currentUser.value !== null)

export function setAuth(user, session)  // 登录成功
export function setCurrentUser(user)    // 只改资料
export function clearAuth()             // 退出 / 401
export function getAccessToken()        // 给 request.ts 用
```

**为什么不把这些继续放在 `useAuth.ts`？**

因为 `request.ts` 需要 `getAccessToken()`。如果放在 `useAuth.ts`：

```
request.ts → useAuth.ts → request.ts  ❌ 循环依赖
```

抽出来之后：

```
request.ts ─┐
            ├─→ auth-store.ts  ✅
useAuth.ts ─┘
```

**`auth-store.ts` 里的两个细节：**

1. **启动时恢复 + 过期检查**

```ts
const initialSession = loadSession()
const initialUser = initialSession ? loadUser() : null
```

`loadSession()` 会检查 `expiresAt`，过期前 60 秒就当作失效，并清掉 localStorage。这样应用一打开就不会显示「已登录」但实际 token 已经过期。

2. **localStorage 读写都包了 try/catch**

```ts
try {
  return localStorage.getItem(key)
} catch {
  return null
}
```

浏览器隐私模式、禁用存储、存储配额满，都可能让 `localStorage` 抛异常。登录态丢失可以接受，整个应用白屏不可接受。

**为什么 `getAccessToken()` 不在这里做过期检查？**

启动时已经检查过一次。运行过程中 token 过期，应该让请求真的发到服务端，拿到 401，再走统一的「清空 + 弹登录框」流程。这样用户能看到明确提示，而不是某次请求悄悄没带 token。

---

## 4. 改造前后对比

### 4.1 发评论

**改造前**（`comment-section.vue`）：

```ts
const accessToken = getAccessToken()

const res = await fetch('/api/comments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
  },
  body: JSON.stringify({
    articleId: props.articleId,
    nickname: user.value.username,
    email: user.value.email,
    content: form.content
  })
})

if (!res.ok) {
  const data = await res.json().catch(() => ({ error: '提交失败' }))
  errors.content = data.error || '评论提交失败，请稍后重试'
  submitting.value = false
  return
}

const data = await res.json()
// 这里才拿到评论
```

**改造后**：

```ts
await createComment(props.articleId, form.content)
```

`createComment` 内部：

```ts
export async function createComment(articleId: number, content: string): Promise<Comment> {
  const data = await request<CreateCommentResponse>({
    url: '/comments',
    method: 'POST',
    data: { articleId, content },
    skipErrorToast: true
  })
  return data.comment
}
```

少了什么？

- 不用手动取 token、拼 `Authorization`
- 不用手动 `JSON.stringify`
- 不用判断 `res.ok`
- 不用手动 `res.json()`
- 不用手动处理 401
- 不用在每个 catch 里写「网络错误，请稍后重试」

**为什么 POST body 里不再传 `nickname` / `email`？**

因为后端 `api/comments.ts` 是从 JWT 里解析用户信息的：

```ts
const authUser = authData.user
const userMeta = authUser.user_metadata || {}

const newComment = {
  nickname: userMeta.username || authUser.email?.split('@')[0] || '用户',
  email: authUser.email || '',
  content: String(content)
}
```

前端传的 `nickname` / `email` 会被忽略。既然请求层已经自动带 token，前端就没必要再传这两个字段。**这也更安全**：用户信息以服务端解析的 token 为准，前端改不了。

### 4.2 文章列表

**改造前**：

```ts
fetch('/api/articles')
  .then(res => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json() })
  .then(data => { state.summaries = data.articles })
  .catch(e => { state.error = e.message })
```

**改造后**：

```ts
const data = await request<ArticleListResponse>({
  url: '/articles',
  skipErrorToast: true
})
state.summaries = data.articles ?? []
```

**为什么这里 `skipErrorToast: true`？**

因为 `text-homepage.vue` 自己已经有错误 UI：

```html
<div v-else-if="state.error" class="status-msg error">
  <p>加载失败：{{ state.error }}</p>
  <button @click="retry">重试</button>
</div>
```

如果再弹一个全局 toast，用户会同时看到两处错误提示。**全局 toast 是默认值，不是强制值**——页面有更合适的展示位置时，应该关掉它。

### 4.3 登录

**改造前**：

```ts
const res = await fetch('/api/auth', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'login', email, password })
})
const data = await res.json()
if (!res.ok || !data.session) {
  return { success: false, error: data.error || '登录失败' }
}
```

**改造后**：

```ts
const data = await request<AuthResponse>({
  url: '/auth',
  method: 'POST',
  data: { action: 'login', email, password },
  skipAuth: true,
  skipErrorToast: true
})

if (!data.session) {
  return { success: false, error: '登录失败：服务端未返回登录凭证' }
}

setAuth(data.user, data.session)
```

**为什么登录要关掉全局 toast？**

登录弹窗里已经有 `serverError` 红字：

```ts
serverError.value = result.error || '操作失败，请稍后重试'
```

错误应该显示在输入框旁边，而不是屏幕顶部再飘一个。这是 UX 细节，也是面试时可以讲的「按场景选择错误展示方式」。

---

## 5. 全局 Toast 和 Loading 是怎么接上的

### 5.1 Toast

`useToast.ts` 把消息队列放在模块顶层：

```ts
const toasts = ref<ToastItem[]>([])

export function showToast(message, type = 'info', duration = 3000) {
  // 同一条消息不重复弹
  // 3~4 秒后自动移除
}
```

`toast-container.vue` 只负责渲染：

```vue
<Teleport to="body">
  <TransitionGroup name="toast" tag="div" class="toast-container">
    <div v-for="item in toasts" :key="item.id" class="toast" :class="`toast--${item.type}`">
      ...
    </div>
  </TransitionGroup>
</Teleport>
```

`App.vue` 里挂一次：

```vue
<ToastContainer />
```

这样 `request.ts` 里可以直接：

```ts
import { toast } from '@/composables/useToast'
toast.error(message)
```

**为什么不用组件内 `props` 传？**

因为 `request.ts` 是普通 TS 模块，拿不到 Vue 组件实例。把状态放模块顶层，任何地方 import 都能往同一个队列里塞消息。

**为什么要去重？**

并发 3 个请求同时 500，如果不去重，屏幕顶部会叠 3 条一模一样的话。去重逻辑：

```ts
const duplicated = toasts.value.some(item => item.type === type && item.message === message)
if (duplicated) return
```

### 5.2 Loading

`useLoading.ts`：

```ts
const pendingCount = ref(0)

export function beginLoading() { pendingCount.value++ }
export function endLoading() { pendingCount.value = Math.max(0, pendingCount.value - 1) }
```

`loading-bar.vue`：

```ts
const { isLoading } = useLoading()
```

```html
<div class="loading-bar" :class="{ 'loading-bar--active': isLoading }">
  <div class="loading-bar__inner"></div>
</div>
```

`request.ts` 的请求/响应拦截器负责 `beginLoading()` / `endLoading()`。组件完全不用关心。

---

## 6. 怎么自测（不要只看编译通过）

### 6.1 三条命令

```bash
pnpm type-check   # 类型有没有错
pnpm build        # 生产构建能不能过
pnpm dev          # 本地跑起来
```

> 这个项目的 `node_modules` 是 pnpm 安装的。如果你用 npm 装包，可能会遇到依赖树冲突。统一用 `pnpm add xxx`。

### 6.2 Network 面板看什么

打开 DevTools → Network，筛选 `Fetch/XHR`：

1. 请求 URL 是不是 `/api/articles`，而不是 `/articles`？
   - 说明 `baseURL` 生效了。
2. 已登录时，请求头有没有 `Authorization: Bearer ...`？
   - 说明请求拦截器生效了。
3. 登录接口（`/api/auth`）有没有 `Authorization`？
   - 不应该有。说明 `skipAuth` 生效了。
4. 请求失败时，页面顶部有没有 toast？
   - 说明响应拦截器生效了。
5. 同时发多个请求时，顶部进度条是不是最后一个请求结束才消失？
   - 说明计数逻辑正确。

### 6.3 手动模拟 401

在 Console 里执行：

```js
localStorage.setItem('blog_session', JSON.stringify({
  accessToken: 'fake-token',
  refreshToken: 'fake-refresh',
  expiresAt: Math.floor(Date.now() / 1000) + 3600
}))
localStorage.setItem('blog_user', JSON.stringify({
  id: 'test',
  username: 'tester',
  email: 't@example.com'
}))
location.reload()
```

然后去文章页发一条评论。预期：

1. 请求头带 `Authorization: Bearer fake-token`
2. 后端返回 401
3. 顶部弹「登录已过期，请重新登录」
4. 登录弹窗自动打开
5. Header 的「登录」按钮重新出现（登录态被清空）

### 6.4 手动模拟断网

DevTools → Network → 选择 `Offline`，然后刷新页面或发评论。

预期：

- 顶部 toast：「网络连接失败，请检查网络」
- 控制台没有未捕获的 Promise 异常
- 页面不会白屏

### 6.5 本次改造已经验证过的

- `pnpm type-check` 通过
- `pnpm build` 通过
- 首页、文章列表页正常渲染
- 请求失败时，`text-homepage` 显示「加载失败 + 重试」，没有未捕获异常
- 模拟 401：返回 `ApiError`、清空登录态、打开登录弹窗、弹 toast
- 请求头正确注入 `Authorization`
- loading 计数 2 → 1 → 0 的行为正确
- toast 组件能正常渲染和自动消失

---

## 7. 面试怎么讲

### 7.1 30 秒版本

> 我在博客项目里重写了请求层。用 `axios.create` 配了 `baseURL` 和 10 秒超时；请求拦截器统一注入 Bearer token，并用计数器维护全局 loading；响应拦截器把 `AxiosResponse` 解包成 `data`，按 HTTP 状态码和后端 `error` 字段统一生成中文错误，401 时清空登录态并打开登录弹窗，其他错误统一 toast。对外暴露 `request<T>(config): Promise<T>`，业务层拿到的直接是带类型的响应体。还加了 `skipAuth`、`skipErrorToast` 这类按请求的开关，处理登录、表单等特殊场景。

### 7.2 2 分钟版本（按这个顺序讲）

1. **背景**：原来 9 个请求散在 4 个文件里，每个都手写 token、`res.ok`、`res.json`，错误提示也不统一。
2. **实例**：`axios.create({ baseURL: '/api', timeout: 10000 })`，以后换域名只改环境变量。
3. **请求拦截器**：注入 token；用 `pendingCount` 计数而不是布尔值，解决并发请求 loading 提前消失的问题。
4. **响应拦截器**：成功时 `return response.data` 解包；失败时按「后端中文 → 状态码映射 → 网络错误」的优先级生成文案。
5. **401 的细节**：只有请求带 token 时才当作登录过期；登录接口输错密码也是 401，不能踢人。并发 401 加锁只处理一次。
6. **泛型**：`request<T>` 的 `T` 是响应体类型，组件里有完整提示；axios 的类型推断对泛型有条件类型限制，所以断言了一次。
7. **分层**：登录态抽到 `auth-store.ts`，避免 `request.ts` 和 `useAuth.ts` 循环依赖；401 之后 UI 怎么做，用 `setUnauthorizedHandler` 回调注册，请求层不依赖路由或组件。
8. **可配置**：`skipAuth`、`skipLoading`、`skipErrorToast`、`skipAuthRedirect` 处理特殊场景，避免「一刀切」。
9. **验证**：type-check、build、Network 面板、模拟 401 / 断网。

### 7.3 常见追问

**Q：为什么不用原生 fetch？**

> fetch 只负责发请求，不带超时、不带拦截器、不带自动 JSON 解析。这些都要自己封装。axios 的拦截器机制和类型定义更成熟，适合做统一请求层。如果项目很小、请求很少，原生 fetch 也够用；这个项目有 9 个请求、涉及 token 和统一错误处理，用 axios 更省事。

**Q：拦截器里 `return response.data` 之后，TypeScript 类型怎么办？**

> 运行时确实返回的是 data，但 axios 的类型签名默认返回 `AxiosResponse<T>`。我在 `request<T>` 里用 `instance.request<T, T>` 并断言一次，同时写注释说明原因。关键是不要为了省事把整个返回值标成 `any`，那样调用方就失去类型保护了。

**Q：多个请求同时 401 会怎样？**

> 响应拦截器里有一个 `handlingUnauthorized` 锁，1 秒内只处理一次。否则会重复清空登录态、重复打开弹窗、重复弹 toast。toast 本身也有同文案去重，但锁是更根本的保证。

**Q：token 过期了怎么续？**

> 这个项目目前没做 refresh token。Supabase 登录时返回了 `refreshToken`，如果要续期，可以在响应拦截器里判断 401，先用 refreshToken 换新 token，再重放原请求。要注意：刷新请求本身不能再走同一个拦截器，否则会递归；还要加一个「正在刷新」的 Promise，避免并发请求同时去刷新。当前项目规模小，先采用「过期就重新登录」的策略。

**Q：为什么 401 不直接 `router.push('/login')`？**

> 这个博客没有独立的登录页，登录是全局弹窗。所以请求层不直接依赖 router，而是暴露 `setUnauthorizedHandler`，由 `main.ts` 决定 401 之后是弹窗还是跳转。这样请求层和路由解耦，以后加 `/login` 页面也不用改请求层。

**Q：请求层和 api 层有什么区别？**

> 请求层（`utils/request.ts`）只关心「怎么发 HTTP」：baseURL、token、超时、错误、loading。api 层（`api/articles.ts`、`utils/comment-store.ts`）关心「业务接口」：URL 是什么、参数怎么传、响应体长什么样、404 要不要返回 null。组件只调用 api 层，不直接碰请求层。

**Q：为什么 loading 用计数器？**

> 并发请求下布尔值会被先返回的请求提前关掉。计数器保证「最后一个请求结束才隐藏」。同时响应阶段用 `__loadingTracked` 标记，避免给 `skipLoading` 的请求错误地减计数。

---

## 8. 闭卷重写清单

如果你要「不用 AI 从零重写」，按这个顺序做，每完成一步都能跑：

### 第 1 步：只写 axios 实例

```ts
const instance = axios.create({
  baseURL: '/api',
  timeout: 10000
})
```

在任意一个 api 文件里用它发一次文章列表，确认能拿到数据。

### 第 2 步：加请求拦截器

- 从 `localStorage` 读 token，拼 `Authorization`
- 在 Network 面板确认请求头有 token
- 先不要做 loading，不要做 401

### 第 3 步：加响应拦截器（只做解包）

```ts
response => response.data
```

把文章列表改成 `const data = await instance.get('/articles')`，确认 `data` 直接就是 `{ articles }`。

### 第 4 步：加错误处理

- 建 `ApiError`
- 建状态码映射表
- 失败时 `toast.error(message)`
- 先不做 401

### 第 5 步：加 401

- 建 `auth-store.ts`，把 `useAuth.ts` 里的 token 读写搬过去
- `request.ts` 只依赖 `auth-store.ts`
- `main.ts` 注册 `setUnauthorizedHandler`
- 用 6.3 的方法模拟 401

### 第 6 步：加 loading

- `useLoading.ts` 计数器
- 请求拦截器 `beginLoading()`，响应拦截器 `endLoading()`
- 加 `__loadingTracked` 防止漏减
- 同时发 3 个请求，确认进度条最后才消失

### 第 7 步：加泛型

```ts
export function request<T>(config: AxiosRequestConfig): Promise<T> {
  return instance.request<T, T>(config) as unknown as Promise<T>
}
```

给文章、评论、登录分别写响应体 interface，确认编辑器有提示。

### 第 8 步：迁移业务代码

按这个顺序，每迁一个就跑一次：

1. `src/api/articles.ts`
2. `src/utils/comment-store.ts`
3. `src/components/comment-section.vue`
4. `src/composables/useAuth.ts`

全部迁完后，全局搜索：

```
fetch('/api
axios.
```

应该只剩 `request.ts` 里还有 axios，业务代码里没有直接 `fetch('/api/...')`。

### 第 9 步：逐行自问

对着 `request.ts` 的每一行问自己：

1. 这行删掉会怎样？
2. 为什么是这个顺序？
3. 如果并发会怎样？
4. 如果用户没登录会怎样？
5. 如果后端返回 500 会怎样？
6. 如果断网会怎样？
7. 如果 token 过期会怎样？
8. 如果登录密码输错会怎样？

能答上来，才算真的会了。

---

## 9. 最后：这次改造的边界

为了避免你误以为请求层是万能的，明确一下它**不负责**什么：

- **不负责业务缓存**：文章列表「只请求一次」的缓存逻辑在 `src/api/articles.ts` 的 `state.fetched` 里，不在请求层。
- **不负责表单校验**：评论至少 2 个字、密码至少 6 位，这些在组件和后端，不在请求层。
- **不负责 refresh token**：当前策略是「过期重新登录」。
- **不负责权限判断**：谁能评论、谁能改文章，由后端 JWT + Supabase 决定，前端只负责把 401/403 翻译成提示。
- **不负责请求重试**：失败就失败，需要重试的页面自己提供「重试」按钮。

请求层的职责只有一句话：**让业务代码发请求时，只关心「请求什么」和「拿到什么类型」，不关心「怎么发、怎么错、怎么提示」。**
