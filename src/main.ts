import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setUnauthorizedHandler } from './utils/request'
import { useAuth } from './composables/useAuth'

const app = createApp(App)
app.use(router)

/**
 * 把「401 之后 UI 怎么反应」注册给请求层。
 *
 * 为什么不直接在 request.ts 里 import useAuth？
 * 因为 useAuth.ts 也要 import request.ts 发请求，互相 import 会形成循环依赖。
 * 这里用「注册回调」把方向反过来：request.ts 只负责发现 401 并清空登录态，
 * 具体是弹登录框、还是跳 /login 页面，由应用入口决定。
 */
const { openAuthModal } = useAuth()

setUnauthorizedHandler(() => {
  // 这个博客没有独立的 /login 页面，登录是一个全局弹窗。
  // 所以「401 跳登录」在这里的等价实现是：清空登录态 + 打开登录弹窗。
  openAuthModal('login')
})

app.mount('#app')
