<template>
  <div>
    <header class="header" :class="{ 'header-hidden': headerHidden }">
      <div class="container">
        <router-link to="/" class="logo" aria-label="Sunn 首页">
            <span class="logo-mark">S</span>
            <span class="logo-word">Sunn</span>
          </router-link>
        <div class="header-right">
          <nav ref="navEl" class="nav" :class="{ 'nav-sliding': isIndicatorAnimating }">
            <button
              v-for="(link, index) in navLinks"
              :key="link.to"
              :ref="(el) => { if (el) navLinkEls[index] = el }"
              type="button"
              class="nav-link"
              :class="{ 'is-active': index === displayNavIndex }"
              @click="handleNavClick(link, index)"
            >
              {{ link.label }}
            </button>
            <span class="nav-indicator" :style="navIndicatorStyle"></span>
          </nav>

          <!-- 登录/用户按钮 -->
          <button
            v-if="!isAuthenticated"
            type="button"
            class="auth-btn"
            @click="openAuthModal('login')"
          >
            登录
          </button>
          <div v-else class="user-menu">
            <button type="button" class="user-avatar-btn" @click="toggleUserMenu">
              <span class="user-avatar-text">{{ userInitial }}</span>
            </button>
            <transition name="menu-fade">
              <div v-if="userMenuOpen" class="user-dropdown" @click.stop>
                <div class="user-dropdown-header">
                  <span class="user-name">{{ user?.username }}</span>
                  <span class="user-email">{{ user?.email }}</span>
                </div>
                <button type="button" class="user-dropdown-item logout-btn" @click="handleLogout">
                  退出登录
                </button>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </header>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import debounce from '@/utils/debounce'

interface NavLink {
  label: string
  to: string
  matches: string[]
}

const router = useRouter()
const route = useRoute()
const { isAuthenticated, user, openAuthModal, logout } = useAuth()

// 用户菜单
const userMenuOpen = ref(false)

const userInitial = computed(() => {
  if (!user.value) return '?'
  return user.value.username.charAt(0).toUpperCase()
})

function toggleUserMenu() {
  userMenuOpen.value = !userMenuOpen.value
}

function handleLogout() {
  userMenuOpen.value = false
  logout()
}

// 点击外部关闭用户菜单
function handleClickOutside(event: MouseEvent) {
  // 在 template 层通过 @click.stop 阻止冒泡到 document
  userMenuOpen.value = false
}

// 监听用户菜单打开的全局点击
watch(userMenuOpen, (open: boolean) => {
  if (open) {
    // 延迟绑定，避免同时触发的 click 事件立即关闭
    setTimeout(() => {
      document.addEventListener('click', handleClickOutside, { once: true })
    }, 100)
  }
})

// Template refs
const navEl = ref<HTMLElement | null>(null)
const navLinkEls: any[] = []

// State
const headerHidden = ref(false)
const lastScrollTop = ref(0)
const scrollThreshold = 72
const indicatorWidth = ref(0)
const indicatorOffset = ref(0)
const indicatorReady = ref(false)
const pendingNavIndex = ref<number | null>(null)
const disableIndicatorTransition = ref(true)
let navigationTimer: ReturnType<typeof setTimeout> | null = null
let animationTimer: ReturnType<typeof setTimeout> | null = null
const isIndicatorAnimating = ref(false)
let isScrollListenerBound = false

// Nav links (static)
const navLinks: NavLink[] = [
  { label: '首页', to: '/', matches: ['Home'] },
  { label: '项目', to: '/projects', matches: ['ProjectsPage', 'ProjectDetail', 'TdmaProjectDetail'] },
  { label: '博客', to: '/text-homepage', matches: ['TextHomePage', 'ClassificationPage', 'TextRead'] },
  { label: '关于', to: '/personal', matches: ['PersonalHomepage'] }
]

// Computed
const activeNavIndex = computed(() => {
  const index = navLinks.findIndex(link => link.matches.includes(route.name as string))
  return index === -1 ? 0 : index
})

const displayNavIndex = computed(() => {
  return pendingNavIndex.value === null ? activeNavIndex.value : pendingNavIndex.value
})

const navIndicatorStyle = computed(() => ({
  width: `${indicatorWidth.value}px`,
  transform: `translateX(${indicatorOffset.value}px)`,
  opacity: indicatorReady.value ? 1 : 0,
  transition: disableIndicatorTransition.value
    ? 'none'
    : 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), width 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease'
}))

const shouldHideOnScroll = computed(() => {
  const hidePages = ['TextHomePage', 'ClassificationPage', 'TextRead']
  return hidePages.includes(route.name as string)
})

// Methods
const bindScrollListener = () => {
  if (isScrollListenerBound || !debouncedHandleScroll) return
  window.addEventListener('scroll', debouncedHandleScroll, { passive: true })
  isScrollListenerBound = true
}

const unbindScrollListener = () => {
  if (!isScrollListenerBound) return
  window.removeEventListener('scroll', debouncedHandleScroll)
  isScrollListenerBound = false
}

const handleScroll = () => {
  if (!shouldHideOnScroll.value) return

  const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0

  if (scrollTop > lastScrollTop.value && scrollTop > scrollThreshold) {
    headerHidden.value = true
  } else {
    headerHidden.value = false
  }

  lastScrollTop.value = scrollTop
}

const handleResize = () => {
  updateIndicator(displayNavIndex.value, true)
}

const getNavLinkElement = (index: number): HTMLElement | null => {
  return (navLinkEls[index] as unknown as HTMLElement) || null
}

const updateIndicator = (index: number = displayNavIndex.value, immediate = false) => {
  const activeLinkElement = getNavLinkElement(index)

  if (!activeLinkElement || !navEl.value) {
    indicatorReady.value = false
    return
  }

  disableIndicatorTransition.value = immediate
  indicatorWidth.value = activeLinkElement.offsetWidth
  indicatorOffset.value = activeLinkElement.offsetLeft
  indicatorReady.value = true

  if (immediate) {
    requestAnimationFrame(() => {
      disableIndicatorTransition.value = false
    })
  }
}

const triggerIndicatorAnimation = () => {
  isIndicatorAnimating.value = false

  requestAnimationFrame(() => {
    isIndicatorAnimating.value = true
  })

  if (animationTimer) {
    clearTimeout(animationTimer)
  }

  animationTimer = setTimeout(() => {
    isIndicatorAnimating.value = false
    animationTimer = null
  }, 520)
}

const syncScrollBehavior = () => {
  if (shouldHideOnScroll.value) {
    bindScrollListener()
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0
    lastScrollTop.value = scrollTop
    headerHidden.value = scrollTop > scrollThreshold
    return
  }

  unbindScrollListener()
  headerHidden.value = false
  lastScrollTop.value = 0
}

const handleNavClick = (link: NavLink, index: number) => {
  if (index === activeNavIndex.value && route.path === link.to) {
    return
  }

  pendingNavIndex.value = index
  triggerIndicatorAnimation()
  updateIndicator(index)

  if (navigationTimer) {
    clearTimeout(navigationTimer)
  }

  navigationTimer = setTimeout(() => {
    router.push(link.to)
    navigationTimer = null
  }, 220)
}

// Debounced scroll handler
const debouncedHandleScroll = debounce(handleScroll, 80, { leading: true, trailing: true })

// Watch route changes
watch(() => route.name, () => {
  pendingNavIndex.value = null
  syncScrollBehavior()
  nextTick(() => {
    updateIndicator(activeNavIndex.value, true)
  })
})

// Lifecycle
onMounted(() => {
  window.addEventListener('resize', handleResize)
  syncScrollBehavior()
  nextTick(() => {
    updateIndicator(activeNavIndex.value, true)
  })
})

onBeforeUnmount(() => {
  unbindScrollListener()
  debouncedHandleScroll.cancel()
  window.removeEventListener('resize', handleResize)
  if (navigationTimer) {
    clearTimeout(navigationTimer)
  }
  if (animationTimer) {
    clearTimeout(animationTimer)
  }
})
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 18px;
}

.header {
  position: fixed;
  top: 16px;
  left: 50%;
  z-index: 100;
  width: min(1180px, calc(100% - 32px));
  height: 72px;
  line-height: normal;
  transform: translateX(-50%);
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 22px;
  background: rgba(248, 248, 245, 0.72);
  box-shadow:
    0 18px 55px rgba(29, 41, 67, 0.09),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(24px) saturate(155%);
  -webkit-backdrop-filter: blur(24px) saturate(155%);
  transition:
    transform 0.6s var(--ease-out),
    opacity 0.35s ease,
    background 0.4s ease;
}

.header-hidden {
  opacity: 0.94;
  transform: translate(-50%, calc(-100% - 28px));
}

.header .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.logo {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
}

.logo-mark {
  position: relative;
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  overflow: hidden;
  border-radius: 12px;
  background: var(--ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 600;
  line-height: 1;
  box-shadow: 0 10px 24px rgba(16, 24, 40, 0.18);
  transition:
    transform 0.55s var(--ease-out),
    border-radius 0.55s var(--ease-out),
    box-shadow 0.55s ease;
}

.logo-mark::after {
  content: '';
  position: absolute;
  right: 6px;
  bottom: 6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #9ff3df;
  box-shadow: 0 0 12px rgba(159, 243, 223, 0.92);
}

.logo-word {
  font-family: var(--font-display);
  font-size: 1.45rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.logo:hover .logo-mark {
  border-radius: 50%;
  transform: rotate(-8deg) scale(1.06);
  box-shadow: 0 14px 30px rgba(53, 87, 245, 0.24);
}

.nav {
  position: relative;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 4px;
  padding: 4px;
  border: 1px solid rgba(16, 24, 40, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.42);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.72),
    0 8px 26px rgba(26, 35, 58, 0.06);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
}

.nav-link {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 62px;
  padding: 0 15px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 38px;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 0.35s ease,
    transform 0.35s var(--ease-out);
}

.nav-link:hover {
  color: var(--ink-soft);
  transform: translateY(-1px);
}

.nav-link.is-active {
  color: #fff;
}

.nav-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  z-index: 0;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 999px;
  pointer-events: none;
  background:
    linear-gradient(135deg, #111827 0%, #263248 52%, #101828 100%);
  box-shadow:
    0 10px 24px rgba(16, 24, 40, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.13);
  will-change: transform, width;
}

.nav-indicator::after {
  content: '';
  position: absolute;
  top: 5px;
  right: 12px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #77f2d7;
  box-shadow: 0 0 12px rgba(119, 242, 215, 0.9);
}

.nav.nav-sliding .nav-indicator {
  animation: indicator-glow 0.52s ease;
}

.container a {
  text-decoration: none;
}

@keyframes indicator-glow {
  0% { filter: saturate(90%); }
  50% { filter: saturate(125%); }
  100% { filter: saturate(100%); }
}

.header-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 10px;
}

.auth-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 20px;
  border: 1px solid rgba(16, 24, 40, 0.1);
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 10px 26px rgba(16, 24, 40, 0.16);
  transition:
    transform 0.4s var(--ease-out),
    box-shadow 0.4s ease,
    background 0.3s ease;
}

.auth-btn:hover {
  transform: translateY(-2px);
  background: #1d2939;
  box-shadow: 0 14px 32px rgba(16, 24, 40, 0.22);
}

.user-menu {
  position: relative;
}

.user-avatar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 2px solid rgba(255, 255, 255, 0.88);
  border-radius: 50%;
  background:
    radial-gradient(circle at 30% 24%, rgba(255, 255, 255, 0.5), transparent 30%),
    linear-gradient(135deg, var(--accent), #7b5cff);
  color: #fff;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(53, 87, 245, 0.24);
  transition:
    transform 0.45s var(--ease-out),
    box-shadow 0.4s ease;
}

.user-avatar-btn:hover {
  transform: translateY(-2px) rotate(-4deg);
  box-shadow: 0 15px 32px rgba(53, 87, 245, 0.3);
}

.user-avatar-text {
  line-height: 1;
}

.user-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 200;
  min-width: 220px;
  padding: 7px;
  border: 1px solid rgba(255, 255, 255, 0.82);
  border-radius: 18px;
  background: rgba(251, 251, 249, 0.92);
  box-shadow: 0 24px 70px rgba(23, 33, 54, 0.15);
  backdrop-filter: blur(24px) saturate(150%);
  -webkit-backdrop-filter: blur(24px) saturate(150%);
}

.user-dropdown-header {
  padding: 12px 14px 11px;
  border-bottom: 1px solid var(--line);
}

.user-name {
  display: block;
  color: var(--ink);
  font-size: 0.92rem;
  font-weight: 650;
  line-height: 1.3;
}

.user-email {
  display: block;
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.76rem;
}

.user-dropdown-item {
  display: block;
  width: 100%;
  margin-top: 4px;
  padding: 10px 14px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  font-family: inherit;
  font-size: 0.86rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;
}

.user-dropdown-item:hover {
  background: rgba(16, 24, 40, 0.05);
}

.logout-btn {
  color: #d92d20;
}

.menu-fade-enter-active {
  transition:
    opacity 0.22s ease,
    transform 0.38s var(--ease-out);
}

.menu-fade-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.18s ease;
}

.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

@media (max-width: 768px) {
  .header {
    top: 8px;
    width: calc(100% - 20px);
    height: 62px;
    border-radius: 19px;
  }

  .header .container {
    flex-direction: row;
    gap: 8px;
    padding: 0 10px;
  }

  .logo {
    gap: 0;
  }

  .logo-mark {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    font-size: 1.15rem;
  }

  .logo-word {
    display: none;
  }

  .nav {
    gap: 1px;
    padding: 3px;
  }

  .nav-link {
    min-width: 49px;
    padding: 0 10px;
    font-size: 0.82rem;
    line-height: 34px;
  }

  .nav-indicator {
    top: 3px;
    bottom: 3px;
  }

  .nav-indicator::after {
    display: none;
  }

  .header .container {
    gap: 6px;
  }

  .header-right {
    min-width: 0;
    flex: 1;
    justify-content: flex-end;
    gap: 5px;
  }

  .nav {
    min-width: 0;
    flex-shrink: 1;
  }

  .nav-link {
    min-width: 0;
    flex: 1 1 0;
    padding: 0 7px;
  }

  .auth-btn {
    height: 34px;
    flex-shrink: 0;
    padding: 0 10px;
    font-size: 0.76rem;
  }

  .user-avatar-btn {
    width: 34px;
    height: 34px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .header,
  .logo-mark,
  .nav-link,
  .auth-btn,
  .user-avatar-btn,
  .menu-fade-enter-active,
  .menu-fade-leave-active {
    transition: none;
  }
}
</style>
