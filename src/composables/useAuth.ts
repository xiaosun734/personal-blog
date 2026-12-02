import { ref } from 'vue'
import { ApiError, request } from '@/utils/request'
import {
  clearAuth,
  currentSession,
  currentUser,
  isAuthenticated,
  setAuth,
  setCurrentUser,
  type Session,
  type User
} from '@/utils/auth-store'

// 保持对外类型导出不变，原来 import { User } from '@/composables/useAuth' 的地方不用改
export type { Session, User } from '@/utils/auth-store'

interface AuthResponse {
  user: User
  session: Session | null
}

interface BasicResponse {
  success?: boolean
  message?: string
}

const authModalVisible = ref(false)

/** 把任意异常转成可以展示给用户的文案 */
function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback
}

export function useAuth() {
  // ========== 认证状态 ==========
  // 状态本身放在 auth-store.ts，这里是响应式引用，不是新的 ref
  const user = currentUser
  const session = currentSession

  /** 只更新用户资料（token 不变） */
  function setUser(newUser: User) {
    setCurrentUser(newUser)
  }

  /** 清空登录态：内存 + localStorage 一起清 */
  function clearUser() {
    clearAuth()
  }

  /** 获取当前 access token（如果外部有需要） */
  function getAccessToken(): string | null {
    return session.value?.accessToken || null
  }

  // ========== 登录 ==========
  async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const data = await request<AuthResponse>({
        url: '/auth',
        method: 'POST',
        data: { action: 'login', email, password },
        // 公开接口：不要带旧 token，也不要触发全局 401 跳转
        skipAuth: true,
        // 登录失败要显示在弹窗里，而不是再弹一个 toast
        skipErrorToast: true
      })

      if (!data.session) {
        return { success: false, error: '登录失败：服务端未返回登录凭证' }
      }

      setAuth(data.user, data.session)
      return { success: true }
    } catch (error) {
      return { success: false, error: errorText(error, '网络错误，请稍后重试') }
    }
  }

  // ========== 注册 ==========
  async function register(username: string, email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const data = await request<AuthResponse>({
        url: '/auth',
        method: 'POST',
        data: { action: 'register', username, email, password },
        skipAuth: true,
        skipErrorToast: true
      })

      // 后端有可能「注册成功但自动登录失败」，此时 session 为 null
      if (!data.session) {
        return { success: false, error: '注册成功，但自动登录失败，请手动登录' }
      }

      setAuth(data.user, data.session)
      return { success: true }
    } catch (error) {
      return { success: false, error: errorText(error, '网络错误，请稍后重试') }
    }
  }

  // ========== 登出 ==========
  async function logout() {
    try {
      await request<BasicResponse>({
        url: '/auth',
        method: 'POST',
        data: { action: 'logout' },
        skipErrorToast: true,
        // 主动退出时即使 401，也不需要再弹「登录已过期」
        skipAuthRedirect: true
      })
    } catch {
      // 服务端退出失败不影响本地退出
    } finally {
      clearUser()
    }
  }

  // ========== 忘记密码 ==========
  async function forgotPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      await request<BasicResponse>({
        url: '/auth',
        method: 'POST',
        data: { action: 'forgotPassword', email },
        skipAuth: true,
        skipErrorToast: true
      })
      return { success: true }
    } catch (error) {
      return { success: false, error: errorText(error, '网络错误，请稍后重试') }
    }
  }

  // ========== 重置密码 ==========
  async function updatePassword(token: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      await request<BasicResponse>({
        url: '/auth',
        method: 'POST',
        data: { action: 'updatePassword', token, newPassword },
        // 这里用的是邮件里的 reset token，不是登录 token
        skipAuth: true,
        skipErrorToast: true
      })
      return { success: true }
    } catch (error) {
      return { success: false, error: errorText(error, '网络错误，请稍后重试') }
    }
  }

  // ========== 模态框控制 ==========
  function openAuthModal(_mode: 'login' | 'register' = 'login') {
    // 模态框内部有登录/注册切换按钮，_mode 预留后续使用
    authModalVisible.value = true
  }

  function closeAuthModal() {
    authModalVisible.value = false
  }

  return {
    // 状态
    user,
    isAuthenticated,
    authModalVisible,
    session,

    // 方法
    login,
    register,
    logout,
    forgotPassword,
    updatePassword,
    openAuthModal,
    closeAuthModal,
    setUser,
    clearUser,
    getAccessToken
  }
}
