/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 请求层 baseURL，默认 /api；后端拆域名时改这里 */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
