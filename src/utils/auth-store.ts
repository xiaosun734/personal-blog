import { computed, ref } from 'vue'

/**
 * 登录态「唯一数据源」。
 *
 * 为什么不放在 useAuth.ts 里？
 * 因为 request.ts 也需要读取 token。如果 request.ts 反过来 import useAuth.ts，
 * 而 useAuth.ts 又要 import request.ts 发请求，就会形成循环依赖：
 *
 *   request.ts -> useAuth.ts -> request.ts  ❌
 *
 * 所以把「token/用户信息的读写」单独抽到这里：
 *
 *   request.ts ─┐
 *               ├─> auth-store.ts  ✅
 *   useAuth.ts ─┘
 *
 * 这个文件不依赖 axios，也不依赖 useAuth，谁都可以安全地引用它。
 */

export interface User {
  id: string
  username: string
  email: string
}

export interface Session {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

const STORAGE_KEY_USER = 'blog_user'
const STORAGE_KEY_SESSION = 'blog_session'

/** token 过期前 60 秒就视为过期，避免请求发到一半刚好失效 */
const EXPIRY_BUFFER_SECONDS = 60

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    // 浏览器禁用 localStorage / 隐私模式时，不能让整个应用崩掉
    return null
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 存不进去也不影响本次会话（只是刷新后会丢失登录态）
  }
}

function removeStorage(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    // 忽略
  }
}

function isExpired(session: Session): boolean {
  if (!session.expiresAt) return false
  return Date.now() / 1000 >= session.expiresAt - EXPIRY_BUFFER_SECONDS
}

function loadUser(): User | null {
  const raw = readStorage(STORAGE_KEY_USER)
  if (!raw) return null

  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

function loadSession(): Session | null {
  const raw = readStorage(STORAGE_KEY_SESSION)
  if (!raw) return null

  try {
    const session = JSON.parse(raw) as Session
    if (isExpired(session)) {
      // 启动时发现 token 已过期：顺手把脏数据清掉
      removeStorage(STORAGE_KEY_SESSION)
      removeStorage(STORAGE_KEY_USER)
      return null
    }
    return session
  } catch {
    return null
  }
}

// 应用启动时从 localStorage 恢复一次
const initialSession = loadSession()
const initialUser = initialSession ? loadUser() : null

/** 当前用户（响应式，模板里直接 user.value / user.username 使用） */
export const currentUser = ref<User | null>(initialUser)

/** 当前登录凭证（响应式） */
export const currentSession = ref<Session | null>(initialSession)

/** 是否已登录（派生状态，不要手动改它） */
export const isAuthenticated = computed(() => currentUser.value !== null)

// 有 session 却没有用户信息，说明本地数据不完整，直接清掉
if (initialSession && !initialUser) {
  clearAuth()
}

/** 登录/注册成功后调用：同时更新内存状态和 localStorage */
export function setAuth(user: User, session: Session) {
  currentUser.value = user
  currentSession.value = session
  writeStorage(STORAGE_KEY_USER, JSON.stringify(user))
  writeStorage(STORAGE_KEY_SESSION, JSON.stringify(session))
}

/** 只更新用户资料，不动 token */
export function setCurrentUser(user: User) {
  currentUser.value = user
  writeStorage(STORAGE_KEY_USER, JSON.stringify(user))
}

/** 退出登录 / 401 时调用：内存和 localStorage 一起清空 */
export function clearAuth() {
  currentUser.value = null
  currentSession.value = null
  removeStorage(STORAGE_KEY_USER)
  removeStorage(STORAGE_KEY_SESSION)
}

/** 给 request.ts 用：每次发请求时取最新的 token */
export function getAccessToken(): string | null {
  return currentSession.value?.accessToken ?? null
}
