<template>
  <div ref="pageEl" class="project-detail-page">
    <HeaderComponent />

    <main v-if="project" class="content">
      <section class="detail-hero">
        <div class="container">
          <router-link to="/projects" class="back-link"><span>←</span>返回项目档案</router-link>

          <div class="hero-grid">
            <div class="hero-copy">
              <div class="hero-kicker-row">
                <span class="eyebrow">COMMERCIAL IOT PLATFORM</span>
                <span class="status-pill"><i></i>{{ project.status }}</span>
                <span class="year-label">{{ project.year }}</span>
              </div>
              <h1>智慧农业与<em>畜牧物联网</em></h1>
              <p class="hero-subtitle">农业养殖一体化综合管控平台</p>
              <p class="hero-description">{{ project.description }}</p>
              <div class="tech-row"><span v-for="tech in project.tech" :key="tech">{{ tech }}</span></div>
            </div>

            <figure class="hero-cover">
              <div class="hero-cover-media">
                <img :src="project.cover" :alt="project.name + ' 项目界面总览'" />
              </div>
              <figcaption><span>PRODUCT OVERVIEW</span><span>WEB · 3D · MOBILE</span></figcaption>
            </figure>
          </div>

          <div class="hero-facts">
            <div class="fact-item"><strong>02</strong><span>业务场景</span><small>农业物联 / 数字畜牧</small></div>
            <div class="fact-item"><strong>03</strong><span>产品终端</span><small>管理后台 / 3D 大屏 / App</small></div>
            <div class="fact-item"><strong>05</strong><span>设备接入协议</span><small>MQTT / TCP / HTTP / WS / CoAP</small></div>
            <div class="fact-item"><strong>01</strong><span>统一数据平台</span><small>设备、数据与业务闭环</small></div>
          </div>
        </div>
      </section>

      <section class="overview-section reveal-section">
        <div class="container overview-grid">
          <div class="section-index"><span>01 / OVERVIEW</span><i></i></div>
          <div class="overview-main">
            <span class="eyebrow">ONE PLATFORM · TWO OPERATIONS</span>
            <h2>不是两个孤立的系统，<br />而是一套贯穿现场的数据链路。</h2>
          </div>
          <div class="overview-copy">
            <p class="lead">平台将农业种植与畜牧养殖放在同一套物联网底座之上，从设备接入、实时监测、数据分析，一直延伸到现场控制与移动端协作。</p>
            <p>农业端关注环境变化与生产设施，畜牧端关注牲畜档案、草场状态与放牧安全。两者共享统一的身份、设备、数据和指令体系，同时保留各自清晰的业务界面。</p>
          </div>
        </div>

        <div class="container pillar-grid">
          <article class="pillar-card pillar-card--agriculture">
            <span class="pillar-index">A</span>
            <div><span class="pillar-label">AGRICULTURE</span><h3>农业生产现场</h3><p>看环境、看墒情、看设备状态，并通过 Web 大屏与移动端完成远程控制。</p></div>
            <span class="pillar-arrow">↘</span>
          </article>
          <article class="pillar-card pillar-card--livestock">
            <span class="pillar-index">L</span>
            <div><span class="pillar-label">LIVESTOCK</span><h3>数字畜牧管理</h3><p>管理牲畜档案、草场分区和放牧状态，用 3D 地图与移动端掌握现场。</p></div>
            <span class="pillar-arrow">↘</span>
          </article>
        </div>
      </section>

      <section class="feature-section feature-section--agriculture reveal-section">
        <div class="container">
          <header class="feature-heading">
            <span class="feature-number">01</span>
            <div class="feature-title"><span class="eyebrow">AGRICULTURE IOT</span><h2>让农业生产，<br /><em>从看经验到看数据。</em></h2></div>
            <p>面向种植区、温室和育苗区，将气象、土壤、设备与水肥控制集中在一个可观察、可操作的大屏中。</p>
          </header>

          <figure class="screenshot-frame">
            <div class="screenshot-browser"><span></span><span></span><span></span><small>VOX IOT · AGRICULTURE CONTROL CENTER</small></div>
            <img src="/projects/smart-agriculture/agriculture-dashboard.jpg" alt="智慧农业触控大屏界面" />
            <figcaption><span>智慧农业触控大屏</span><span>气象监测 · 墒情分析 · 设备控制 · 实时告警</span></figcaption>
          </figure>

          <div class="feature-grid">
            <article v-for="feature in agricultureFeatures" :key="feature.title" class="feature-card">
              <span class="card-index">{{ feature.index }}</span>
              <div><h3>{{ feature.title }}</h3><p>{{ feature.description }}</p></div>
            </article>
          </div>
        </div>
      </section>

      <section class="feature-section feature-section--livestock reveal-section">
        <div class="container">
          <header class="feature-heading">
            <span class="feature-number">02</span>
            <div class="feature-title"><span class="eyebrow">DIGITAL LIVESTOCK</span><h2>把牧场状态，<br /><em>从线下带到眼前。</em></h2></div>
            <p>用牲畜档案、三维草场和移动端总览连接牧民、管理人员与牧场现场，让每一头牲畜和每一块草场都有清晰的数据位置。</p>
          </header>

          <figure class="screenshot-frame screenshot-frame--dark">
            <div class="screenshot-browser"><span></span><span></span><span></span><small>SHUMU SPACE · 3D PASTURE MONITORING</small></div>
            <img src="/projects/smart-agriculture/livestock-3d.jpg" alt="数牧空间三维牧场监测界面" />
            <figcaption><span>数牧空间 · 三维监测平台</span><span>草场分区 · 牲畜分布 · 载畜压力 · 超载预警</span></figcaption>
          </figure>

          <div class="feature-grid">
            <article v-for="feature in livestockFeatures" :key="feature.title" class="feature-card feature-card--livestock">
              <span class="card-index">{{ feature.index }}</span>
              <div><h3>{{ feature.title }}</h3><p>{{ feature.description }}</p></div>
            </article>
          </div>
        </div>
      </section>

      <section class="mobile-section reveal-section">
        <div class="container">
          <header class="mobile-heading">
            <div>
              <span class="eyebrow">MOBILE ECOSYSTEM</span>
              <h2>三部手机，<br /><em>三种现场能力。</em></h2>
            </div>
            <p>移动端不是后台的缩小版，而是面向现场使用重新组织的工作入口。语音控制、牧场总览与 AI 问诊分别解决“操作设备”“掌握状态”和“判断问题”三类场景。</p>
          </header>

          <div class="mobile-gallery">
            <article class="mobile-feature mobile-feature--voice">
              <figure class="phone-stage">
                <span class="phone-halo phone-halo--green"></span>
                <div class="phone-frame">
                  <div class="phone-speaker"></div>
                  <img src="/projects/smart-agriculture/agriculture-voice.jpg" alt="智慧农业语音控制界面" />
                </div>
              </figure>
              <div class="mobile-feature-copy">
                <span class="mobile-tag">AGRICULTURE / VOICE</span>
                <h3>按住说话，直接操作设备</h3>
                <p>支持普通话与民族语言切换，将识别结果映射到具体设备操作；常用操作与在线阀门快捷入口让现场人员不必逐层查找。</p>
                <div class="mini-tags"><span>语音识别</span><span>意图映射</span><span>常用操作</span></div>
              </div>
            </article>

            <article class="mobile-feature mobile-feature--overview">
              <figure class="phone-stage">
                <span class="phone-halo phone-halo--blue"></span>
                <div class="phone-frame">
                  <div class="phone-speaker"></div>
                  <img src="/projects/smart-agriculture/livestock-mobile.jpg" alt="牧场智控移动端首页" />
                </div>
              </figure>
              <div class="mobile-feature-copy">
                <span class="mobile-tag">LIVESTOCK / OVERVIEW</span>
                <h3>牧场状态，一眼掌握</h3>
                <p>首页汇总在线牲畜、健康状态、草场压力、今日告警和 3D 牧场，把最需要处理的信息前置，减少现场反复查询。</p>
                <div class="mini-tags"><span>实时指标</span><span>3D 牧场</span><span>今日告警</span></div>
              </div>
            </article>

            <article class="mobile-feature mobile-feature--ai">
              <figure class="phone-stage">
                <span class="phone-halo phone-halo--cyan"></span>
                <div class="phone-frame">
                  <div class="phone-speaker"></div>
                  <img src="/projects/smart-agriculture/livestock-ai-consult.jpg" alt="牧场智控 AI 问诊助手界面" />
                </div>
              </figure>
              <div class="mobile-feature-copy">
                <span class="mobile-tag">LIVESTOCK / AI CONSULT</span>
                <h3>描述症状，获得问诊建议</h3>
                <p>输入牲畜症状后可继续补充畜种、持续时间和现场情况，AI 返回典型症状、处理建议与风险提示，同时保留历史会话便于追踪。</p>
                <div class="mini-tags"><span>症状描述</span><span>连续追问</span><span>历史会话</span></div>
              </div>
            </article>
          </div>

          <p class="ai-disclaimer">AI 问诊结果仅作辅助参考，不能替代当地兽医诊断；紧急情况应及时联系专业兽医。</p>
        </div>
      </section>

      <section class="architecture-section reveal-section">
        <div class="container">
          <header class="architecture-heading">
            <div><span class="eyebrow">SYSTEM ARCHITECTURE</span><h2>从设备到界面，<br />一条完整的数据通路。</h2></div>
            <p>前端只负责呈现与交互，权限、设备指令、数据解析和持久化由统一服务层完成，为多终端与多协议接入提供稳定边界。</p>
          </header>
          <div class="architecture-flow">
            <article v-for="(layer, index) in architectureLayers" :key="layer.title" class="architecture-layer">
              <div class="layer-top"><span>{{ layer.index }}</span><small>{{ layer.label }}</small></div>
              <h3>{{ layer.title }}</h3>
              <div class="layer-tags"><span v-for="tag in layer.tags" :key="tag">{{ tag }}</span></div>
              <i v-if="index < architectureLayers.length - 1" class="flow-arrow">↓</i>
            </article>
          </div>
        </div>
      </section>

      <section class="outcome-section reveal-section">
        <div class="container outcome-card">
          <span class="eyebrow">PROJECT OUTCOME</span>
          <h2>从设备接入，到数据判断，<br />再到现场控制。</h2>
          <p>这个项目覆盖农业与畜牧两类真实业务场景，并将 Web 管理端、3D 可视化、移动端、统一后端和多种物联网协议连接成一套可实际交付的行业平台。</p>
          <div class="outcome-actions">
            <router-link to="/projects" class="primary-action">返回项目档案<span>↗</span></router-link>
            <span class="outcome-note">COMMERCIAL DELIVERY · {{ project.year }}</span>
          </div>
        </div>
      </section>
    </main>

    <main v-else class="project-not-found">
      <span>PROJECT NOT FOUND</span><h1>没有找到这个项目</h1><router-link to="/projects">返回项目档案</router-link>
    </main>
  </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import HeaderComponent from '@/components/header-component.vue'
import { projects } from '@/data/projects'

interface Feature { index: string; title: string; description: string }
interface ArchitectureLayer { index: string; label: string; title: string; tags: string[] }

const route = useRoute()
const pageEl = ref<HTMLElement | null>(null)
const project = computed(() => projects.find(item => item.id === route.params.id))
let observer: IntersectionObserver | null = null

const agricultureFeatures: Feature[] = [
  { index: '01', title: '气象与八要素监测', description: '集中呈现空气温湿度、风速风向、气压、雨量、光照、辐射和二氧化碳等信息，形成完整的农田环境画像。' },
  { index: '02', title: '墒情与趋势分析', description: '按种植区、温室和育苗区查看土壤含水率，并在 1 小时、6 小时和 24 小时区间对比气象与墒情变化。' },
  { index: '03', title: '设备状态与实时告警', description: '统一展示水泵、阀门等设备的在线状态、最后通信时间和异常情况，帮助管理人员快速定位离线与故障设备。' },
  { index: '04', title: '设备远程控制', description: '支持水泵、阀门的开启、关闭和复位，并记录平台下发状态与现场遥测反馈之间的确认关系。' },
  { index: '05', title: '多语言语音输入', description: '通过按住说话完成语音识别，支持普通话与民族语言切换，并将自然语言意图映射到可执行的设备操作。' },
  { index: '06', title: '常用操作快捷入口', description: '语音页同步提供常用操作和在线阀门列表，现场人员可直接选择设备执行，而不必逐层进入设备详情。' }
]

const livestockFeatures: Feature[] = [
  { index: '01', title: '牲畜档案与来源追踪', description: '记录耳标、品种、性别、所属草场、账号归属、健康状态和最后上报时间，并支持购入与生产来源、母畜关系追溯。' },
  { index: '02', title: '3D 牧场与草场分区', description: '基于卫星地形构建三维牧场，将牧户定居点、夜间休息区、草场质量与牲畜分布叠加到统一空间视图中。' },
  { index: '03', title: '草场承载力预警', description: '对比当前载畜量、理论载畜量和压力指数，对超载草场给出明确预警，辅助放牧调度和草场保护。' },
  { index: '04', title: '健康状态与移动端总览', description: '在手机端汇总在线牲畜、健康率、草场压力、今日告警和 3D 牧场，让现场人员随时掌握牧区状态。' },
  { index: '05', title: 'AI 问诊助手', description: '输入牲畜症状、畜种和持续时间，获取典型症状、处理建议与风险提示，并可围绕同一问题继续追问。' },
  { index: '06', title: '历史会话与安全提示', description: '保留问诊对话与历史会话入口，同时明确 AI 结果仅供参考，不能替代当地兽医的临床诊断。' }
]

const architectureLayers: ArchitectureLayer[] = [
  { index: '01', label: 'EXPERIENCE', title: '多端体验层', tags: ['Web 管理后台', '3D 触控大屏', '移动端 App'] },
  { index: '02', label: 'SERVICE', title: '统一服务层', tags: ['Go API', 'JWT / RBAC', '设备指令', '协议解析'] },
  { index: '03', label: 'DATA', title: '数据与缓存层', tags: ['MySQL', 'MongoDB', 'Redis'] },
  { index: '04', label: 'DEVICE', title: '设备接入层', tags: ['MQTT', 'TCP', 'HTTP', 'WebSocket', 'CoAP'] }
]

onMounted(() => {
  const sections = pageEl.value?.querySelectorAll<HTMLElement>('.reveal-section')
  if (!sections?.length) return
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer?.unobserve(entry.target)
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
  sections.forEach(section => observer?.observe(section))
})

onBeforeUnmount(() => observer?.disconnect())
</script>
<style scoped>
.project-detail-page { min-height: 100vh; color: var(--ink); background: transparent; }
.content { position: relative; }
.container { width: min(1180px, calc(100% - 48px)); margin: 0 auto; }
.detail-hero { padding: 132px 0 74px; }
.back-link { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 34px; color: var(--muted); font-size: 0.75rem; font-weight: 650; text-decoration: none; transition: color 0.3s ease, gap 0.4s var(--ease-out); }
.back-link span { transition: transform 0.4s var(--ease-out); }
.back-link:hover { gap: 14px; color: var(--ink); }
.back-link:hover span { transform: translateX(-3px); }
.hero-grid { display: grid; grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr); gap: clamp(38px, 6vw, 76px); align-items: center; }
.hero-copy { animation: hero-copy-in 1s var(--ease-out) both; }
.hero-kicker-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 20px; }
.eyebrow { display: block; color: var(--accent); font-size: 0.62rem; font-weight: 750; letter-spacing: 0.2em; }
.status-pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 9px; border: 1px solid rgba(22, 125, 94, 0.12); border-radius: 999px; background: rgba(22, 125, 94, 0.06); color: #167d5e; font-size: 0.59rem; font-weight: 700; }
.status-pill i { width: 6px; height: 6px; border-radius: 50%; background: #23b98b; box-shadow: 0 0 0 4px rgba(35, 185, 139, 0.1); }
.year-label { color: var(--muted-light); font-family: var(--font-display); font-size: 0.95rem; }
.hero-copy h1 { margin: 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(3.5rem, 6.4vw, 6.2rem); font-weight: 500; letter-spacing: -0.06em; line-height: 0.98; }
.hero-copy h1 em { display: block; background: linear-gradient(105deg, #0f6d53 8%, #28a883 55%, #66b9d4 100%); -webkit-background-clip: text; background-clip: text; color: transparent; font-style: normal; }
.hero-subtitle { margin: 24px 0 0; color: var(--ink-soft); font-size: 1rem; font-weight: 650; letter-spacing: 0.01em; }
.hero-description { margin: 18px 0 0; color: var(--muted); font-size: 0.91rem; line-height: 1.85; }
.tech-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 28px; }
.tech-row span { padding: 7px 10px; border: 1px solid rgba(16, 24, 40, 0.08); border-radius: 999px; background: rgba(255, 255, 255, 0.42); color: var(--muted); font-size: 0.63rem; font-weight: 650; }
.hero-cover { margin: 0; animation: hero-cover-in 1.1s var(--ease-out) 0.12s both; }
.hero-cover-media { overflow: hidden; border: 8px solid rgba(255, 255, 255, 0.66); border-radius: 30px; background: #07111a; box-shadow: 0 42px 100px rgba(22, 35, 52, 0.17), inset 0 1px 0 rgba(255, 255, 255, 0.9); transform: perspective(1200px) rotateY(-2.2deg) rotateX(1deg); transition: transform 0.8s var(--ease-out), box-shadow 0.7s ease; }
.hero-cover:hover .hero-cover-media { box-shadow: 0 52px 120px rgba(22, 35, 52, 0.22); transform: perspective(1200px) rotateY(0) rotateX(0) translateY(-5px); }
.hero-cover img { display: block; width: 100%; height: auto; }
.hero-cover figcaption { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 12px 6px 0; color: var(--muted-light); font-size: 0.53rem; font-weight: 750; letter-spacing: 0.14em; }
.hero-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 58px; }
.fact-item { position: relative; padding: 18px 19px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.78); border-radius: 18px; background: rgba(255, 255, 255, 0.46); box-shadow: 0 14px 38px rgba(30, 42, 68, 0.055); }
.fact-item::after { content: ''; position: absolute; right: -28px; bottom: -36px; width: 78px; height: 78px; border: 1px solid rgba(53, 87, 245, 0.08); border-radius: 50%; }
.fact-item strong, .fact-item span, .fact-item small { display: block; }
.fact-item strong { color: var(--ink); font-family: var(--font-display); font-size: 2.3rem; font-weight: 500; letter-spacing: -0.05em; line-height: 1; }
.fact-item span { margin-top: 9px; color: var(--ink-soft); font-size: 0.72rem; font-weight: 650; }
.fact-item small { margin-top: 5px; color: var(--muted-light); font-size: 0.58rem; line-height: 1.5; }
.reveal-section { opacity: 0; filter: blur(7px); transform: translateY(34px); transition: opacity 0.85s ease, filter 0.85s var(--ease-out), transform 0.95s var(--ease-out); }
.reveal-section.is-visible { opacity: 1; filter: blur(0); transform: translateY(0); }
.overview-section { padding: 88px 0 68px; }
.overview-grid { display: grid; grid-template-columns: 120px minmax(0, 1.1fr) minmax(300px, 0.9fr); gap: 34px; align-items: start; padding-bottom: 62px; border-bottom: 1px solid var(--line); }
.section-index { display: flex; align-items: center; gap: 12px; padding-top: 7px; color: var(--muted-light); font-size: 0.56rem; font-weight: 750; letter-spacing: 0.14em; }
.section-index i { flex: 1; height: 1px; background: var(--line-strong); }
.overview-main h2 { margin: 13px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.9rem, 5vw, 4.8rem); font-weight: 500; letter-spacing: -0.05em; line-height: 1.07; }
.overview-copy { padding-top: 7px; color: var(--muted); font-size: 0.9rem; line-height: 1.85; }
.overview-copy p { margin: 0 0 17px; }
.overview-copy .lead { color: var(--ink-soft); font-size: 1.04rem; line-height: 1.75; }
.pillar-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 48px; }
.pillar-card { position: relative; display: flex; min-height: 190px; align-items: flex-start; gap: 22px; overflow: hidden; padding: 28px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 24px; background: rgba(255, 255, 255, 0.48); box-shadow: 0 18px 48px rgba(30, 42, 68, 0.065); transition: transform 0.55s var(--ease-out), box-shadow 0.5s ease; }
.pillar-card::after { content: ''; position: absolute; right: -40px; bottom: -80px; width: 210px; height: 210px; border-radius: 50%; background: radial-gradient(circle, rgba(45, 184, 151, 0.14), transparent 68%); }
.pillar-card--livestock::after { background: radial-gradient(circle, rgba(83, 138, 220, 0.15), transparent 68%); }
.pillar-card:hover { box-shadow: 0 26px 62px rgba(30, 42, 68, 0.1); transform: translateY(-5px); }
.pillar-index { display: grid; width: 42px; height: 42px; flex: none; place-items: center; border-radius: 14px; background: var(--ink); color: #fff; font-family: var(--font-display); font-size: 1.3rem; }
.pillar-label { color: #198064; font-size: 0.56rem; font-weight: 750; letter-spacing: 0.16em; }
.pillar-card--livestock .pillar-label { color: #3f73c7; }
.pillar-card h3 { margin: 8px 0 9px; color: var(--ink); font-size: 1.18rem; font-weight: 680; }
.pillar-card p { max-width: 390px; margin: 0; color: var(--muted); font-size: 0.83rem; line-height: 1.7; }
.pillar-arrow { position: absolute; top: 24px; right: 26px; color: var(--muted-light); font-size: 1rem; }
.feature-section { padding: 94px 0 104px; }
.feature-section--agriculture { background: linear-gradient(180deg, rgba(237, 247, 242, 0.42), rgba(255, 255, 255, 0.1)); border-top: 1px solid rgba(22, 125, 94, 0.08); border-bottom: 1px solid rgba(22, 125, 94, 0.08); }
.feature-section--livestock { background: linear-gradient(180deg, rgba(232, 240, 255, 0.38), rgba(255, 255, 255, 0.08)); border-bottom: 1px solid rgba(53, 87, 245, 0.08); }
.feature-heading { display: grid; grid-template-columns: 94px minmax(0, 1.05fr) minmax(280px, 0.7fr); gap: 34px; align-items: end; margin-bottom: 40px; }
.feature-number { color: rgba(16, 24, 40, 0.18); font-family: var(--font-display); font-size: 5.3rem; font-weight: 500; letter-spacing: -0.07em; line-height: 0.8; }
.feature-title h2 { margin: 12px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.9rem, 5.2vw, 4.9rem); font-weight: 500; letter-spacing: -0.055em; line-height: 1.02; }
.feature-title h2 em { color: #167d5e; font-style: normal; }
.feature-section--livestock .feature-title h2 em { color: #416fbf; }
.feature-heading > p { margin: 0 0 6px; color: var(--muted); font-size: 0.88rem; line-height: 1.85; }.screenshot-frame { position: relative; margin: 0 0 18px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.76); border-radius: 24px; background: rgba(10, 20, 34, 0.94); box-shadow: 0 30px 80px rgba(24, 35, 55, 0.15); }
.screenshot-browser { display: flex; align-items: center; gap: 6px; padding: 11px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); color: rgba(255, 255, 255, 0.38); }
.screenshot-browser > span { width: 6px; height: 6px; border-radius: 50%; background: rgba(255, 255, 255, 0.2); }
.screenshot-browser > span:first-child { background: #ff8b7c; }
.screenshot-browser > span:nth-child(2) { background: #e8c660; }
.screenshot-browser > span:nth-child(3) { background: #69c996; }
.screenshot-browser small { margin-left: 8px; font-size: 0.5rem; font-weight: 750; letter-spacing: 0.14em; }
.screenshot-frame img { display: block; width: 100%; height: auto; transition: transform 1s var(--ease-out); }
.screenshot-frame:hover img { transform: scale(1.012); }
.screenshot-frame figcaption { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 15px 18px; border-top: 1px solid rgba(255, 255, 255, 0.07); color: rgba(255, 255, 255, 0.66); font-size: 0.67rem; }
.screenshot-frame figcaption span:first-child { color: rgba(255, 255, 255, 0.92); font-weight: 650; }
.screenshot-frame figcaption span:last-child { color: rgba(255, 255, 255, 0.4); font-size: 0.58rem; letter-spacing: 0.04em; }
.feature-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.feature-card { position: relative; display: flex; min-height: 155px; gap: 20px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 20px; background: rgba(255, 255, 255, 0.48); transition: transform 0.45s var(--ease-out), box-shadow 0.45s ease, border-color 0.35s ease; }
.feature-card:hover { border-color: rgba(22, 125, 94, 0.18); box-shadow: 0 22px 50px rgba(30, 42, 68, 0.085); transform: translateY(-4px); }
.feature-card--livestock:hover { border-color: rgba(65, 111, 191, 0.2); }
.card-index { color: var(--muted-light); font-family: var(--font-display); font-size: 1.45rem; line-height: 1; }
.feature-card h3 { margin: 0 0 9px; color: var(--ink); font-size: 1rem; font-weight: 680; }
.feature-card p { margin: 0; color: var(--muted); font-size: 0.81rem; line-height: 1.72; }
.mobile-section { padding: 104px 0; }
.mobile-heading { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 0.52fr); gap: 48px; align-items: end; margin-bottom: 34px; }
.mobile-heading h2 { margin: 13px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(3rem, 5.5vw, 5rem); font-weight: 500; letter-spacing: -0.055em; line-height: 1.03; }
.mobile-heading h2 em { background: linear-gradient(100deg, #167d5e, #416fbf); -webkit-background-clip: text; background-clip: text; color: transparent; font-style: normal; }
.mobile-heading > p { margin: 0 0 6px; color: var(--muted); font-size: 0.88rem; line-height: 1.85; }
.mobile-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: stretch; }
.mobile-feature { display: flex; min-width: 0; flex-direction: column; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 24px; background: rgba(255, 255, 255, 0.47); box-shadow: 0 18px 50px rgba(30, 42, 68, 0.065); transition: transform 0.55s var(--ease-out), box-shadow 0.5s ease; }
.mobile-feature:hover { box-shadow: 0 28px 68px rgba(30, 42, 68, 0.11); transform: translateY(-5px); }
.phone-stage { position: relative; display: flex; min-height: 510px; align-items: center; justify-content: center; margin: 0; overflow: hidden; padding: 26px 20px 20px; background: linear-gradient(180deg, rgba(240, 245, 250, 0.7), rgba(255, 255, 255, 0.12)); }
.phone-halo { position: absolute; top: 22%; left: 50%; width: 280px; height: 280px; border-radius: 50%; background: radial-gradient(circle, rgba(74, 124, 221, 0.19), transparent 68%); filter: blur(22px); transform: translateX(-50%); }
.phone-halo--green { background: radial-gradient(circle, rgba(28, 160, 106, 0.2), transparent 68%); }
.phone-halo--cyan { background: radial-gradient(circle, rgba(57, 155, 219, 0.2), transparent 68%); }
.phone-frame { position: relative; z-index: 1; width: min(224px, 75%); padding: 7px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.8); border-radius: 34px; background: #111827; box-shadow: 0 30px 70px rgba(25, 37, 58, 0.19), inset 0 1px 0 rgba(255, 255, 255, 0.2); transition: transform 0.8s var(--ease-out); }
.mobile-feature:hover .phone-frame { transform: translateY(-5px) scale(1.01); }
.phone-speaker { position: absolute; top: 13px; left: 50%; z-index: 2; width: 52px; height: 5px; border-radius: 999px; background: rgba(16, 24, 40, 0.84); transform: translateX(-50%); }
.phone-frame img { display: block; width: 100%; border-radius: 27px; }
.mobile-feature-copy { display: flex; flex: 1; flex-direction: column; padding: 0 22px 24px; text-align: left; }
.mobile-tag { color: var(--accent); font-size: 0.53rem; font-weight: 750; letter-spacing: 0.15em; }
.mobile-feature--overview .mobile-tag { color: #3f73c7; }
.mobile-feature--ai .mobile-tag { color: #1d84b7; }
.mobile-feature h3 { margin: 9px 0 10px; color: var(--ink); font-size: 1.02rem; font-weight: 680; line-height: 1.4; }
.mobile-feature p { margin: 0; color: var(--muted); font-size: 0.79rem; line-height: 1.72; }
.mini-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: auto; padding-top: 20px; }
.mini-tags span { padding: 5px 7px; border: 1px solid rgba(16, 24, 40, 0.07); border-radius: 999px; background: rgba(255, 255, 255, 0.38); color: var(--muted); font-size: 0.56rem; }
.ai-disclaimer { margin: 18px 0 0; padding: 13px 16px; border: 1px solid rgba(53, 87, 245, 0.08); border-radius: 14px; background: rgba(232, 240, 255, 0.28); color: var(--muted-light); font-size: 0.61rem; line-height: 1.6; text-align: center; }

.architecture-section { padding: 92px 0 104px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: rgba(255, 255, 255, 0.19); }
.architecture-heading { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 0.55fr); gap: 54px; align-items: end; margin-bottom: 38px; }
.architecture-heading h2 { margin: 12px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.8rem, 5vw, 4.6rem); font-weight: 500; letter-spacing: -0.05em; line-height: 1.05; }
.architecture-heading > p { margin: 0 0 6px; color: var(--muted); font-size: 0.87rem; line-height: 1.85; }
.architecture-flow { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.architecture-layer { position: relative; min-height: 190px; padding: 22px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 20px; background: rgba(255, 255, 255, 0.48); box-shadow: 0 15px 40px rgba(30, 42, 68, 0.055); }
.layer-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.layer-top > span { color: var(--accent); font-family: var(--font-display); font-size: 1.1rem; }
.layer-top small { color: var(--muted-light); font-size: 0.52rem; font-weight: 750; letter-spacing: 0.13em; }
.architecture-layer h3 { margin: 30px 0 15px; color: var(--ink); font-size: 1rem; font-weight: 680; }
.layer-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.layer-tags span { padding: 5px 7px; border: 1px solid rgba(16, 24, 40, 0.07); border-radius: 999px; background: rgba(255, 255, 255, 0.38); color: var(--muted); font-size: 0.58rem; }
.flow-arrow { position: absolute; top: 50%; right: -18px; z-index: 2; display: grid; width: 24px; height: 24px; place-items: center; border: 1px solid var(--line); border-radius: 50%; background: var(--paper); color: var(--muted-light); font-size: 0.68rem; font-style: normal; transform: rotate(-90deg); }
.outcome-section { padding: 90px 0 110px; }
.outcome-card { position: relative; overflow: hidden; padding: clamp(38px, 6vw, 70px); border-radius: 30px; background: radial-gradient(circle at 86% 18%, rgba(115, 166, 255, 0.22), transparent 28%), radial-gradient(circle at 12% 90%, rgba(62, 189, 158, 0.18), transparent 30%), #111827; color: #fff; box-shadow: 0 40px 100px rgba(17, 24, 39, 0.2); }
.outcome-card::after { content: ''; position: absolute; top: -140px; right: -100px; width: 410px; height: 410px; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 50%; box-shadow: 0 0 0 52px rgba(255, 255, 255, 0.022), 0 0 0 108px rgba(255, 255, 255, 0.015); }
.outcome-card .eyebrow { color: #7fe2c7; }
.outcome-card h2 { position: relative; z-index: 1; max-width: 850px; margin: 14px 0 0; font-family: var(--font-display); font-size: clamp(3rem, 6vw, 5.5rem); font-weight: 500; letter-spacing: -0.055em; line-height: 1.02; }
.outcome-card > p { position: relative; z-index: 1; max-width: 700px; margin: 25px 0 0; color: rgba(255, 255, 255, 0.55); font-size: 0.9rem; line-height: 1.9; }
.outcome-actions { position: relative; z-index: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 20px; margin-top: 34px; }
.primary-action { display: inline-flex; align-items: center; gap: 13px; padding: 10px 12px 10px 18px; border-radius: 999px; background: #fff; color: var(--ink); font-size: 0.78rem; font-weight: 650; text-decoration: none; transition: gap 0.4s var(--ease-out), transform 0.4s var(--ease-out); }
.primary-action span { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 50%; background: var(--ink); color: #fff; transition: transform 0.4s var(--ease-out); }
.primary-action:hover { gap: 17px; transform: translateY(-2px); }
.primary-action:hover span { transform: rotate(45deg); }
.outcome-note { color: rgba(255, 255, 255, 0.38); font-size: 0.54rem; font-weight: 750; letter-spacing: 0.16em; }
.project-not-found { display: flex; min-height: 100vh; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 40px 20px; text-align: center; }
.project-not-found > span { color: var(--muted-light); font-size: 0.6rem; font-weight: 750; letter-spacing: 0.16em; }
.project-not-found h1 { margin: 0; font-family: var(--font-display); font-size: 3rem; font-weight: 500; }
.project-not-found a { margin-top: 12px; color: var(--accent); text-decoration: none; }
@keyframes hero-copy-in { from { opacity: 0; transform: translateY(20px); filter: blur(8px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
@keyframes hero-cover-in { from { opacity: 0; transform: translateY(25px) scale(0.97); filter: blur(8px); } to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }@media (prefers-reduced-motion: reduce) {
  .hero-copy, .hero-cover { animation: none; }
  .reveal-section { opacity: 1; filter: none; transform: none; transition: none; }
  .hero-cover-media, .pillar-card, .feature-card, .screenshot-frame img, .phone-frame, .primary-action { transition: none; }
}
@media (max-width: 980px) {
  .hero-grid { grid-template-columns: 1fr; }
  .hero-copy { max-width: 760px; }
  .hero-cover { margin-top: 12px; }
  .hero-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .overview-grid { grid-template-columns: 70px minmax(0, 1fr); }
  .overview-copy { grid-column: 2; }
  .feature-heading { grid-template-columns: 70px minmax(0, 1fr); }
  .feature-heading > p { grid-column: 2; max-width: 620px; }
  .mobile-heading { grid-template-columns: 1fr; gap: 22px; }
  .mobile-heading > p { max-width: 660px; }
  .architecture-heading { grid-template-columns: 1fr; gap: 22px; }
  .architecture-heading > p { max-width: 660px; }
  .architecture-flow { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .architecture-layer:nth-child(2) .flow-arrow { display: none; }
}
@media (max-width: 768px) {
  .container { width: calc(100% - 32px); }
  .detail-hero { padding: 108px 0 58px; }
  .back-link { margin-bottom: 26px; }
  .hero-copy h1 { font-size: clamp(3rem, 14vw, 4.5rem); }
  .hero-subtitle { margin-top: 19px; font-size: 0.9rem; }
  .hero-description { font-size: 0.86rem; }
  .hero-cover-media { border-width: 5px; border-radius: 22px; transform: none; }
  .hero-cover figcaption { align-items: flex-start; flex-direction: column; gap: 5px; }
  .hero-facts { gap: 8px; margin-top: 36px; }
  .fact-item { padding: 15px; border-radius: 16px; }
  .fact-item strong { font-size: 1.9rem; }
  .fact-item small { display: none; }
  .overview-section, .feature-section, .mobile-section, .architecture-section, .outcome-section { padding-top: 64px; padding-bottom: 70px; }
  .overview-grid { grid-template-columns: 1fr; gap: 22px; padding-bottom: 44px; }
  .section-index { padding-top: 0; }
  .overview-copy { grid-column: auto; }
  .overview-main h2 { font-size: 2.8rem; }
  .pillar-grid, .feature-grid, .architecture-flow { grid-template-columns: 1fr; }
  .pillar-card { min-height: 160px; padding: 22px; }
  .feature-heading { grid-template-columns: 1fr; gap: 17px; margin-bottom: 28px; }
  .feature-number { font-size: 3.8rem; }
  .feature-title h2 { font-size: 2.8rem; }
  .feature-heading > p { grid-column: auto; font-size: 0.84rem; }
  .screenshot-frame { border-radius: 18px; }
  .screenshot-browser { padding: 9px 11px; }
  .screenshot-frame figcaption { align-items: flex-start; flex-direction: column; gap: 4px; padding: 12px 13px; }
  .screenshot-frame figcaption span:last-child { font-size: 0.53rem; }
  .feature-card { min-height: 0; gap: 15px; padding: 19px; }
  .mobile-heading { grid-template-columns: 1fr; gap: 18px; margin-bottom: 26px; }
  .mobile-heading h2 { font-size: 3rem; }
  .mobile-gallery { grid-template-columns: 1fr; }
  .phone-stage { min-height: 480px; }
  .phone-frame { width: min(250px, 82%); }
  .mobile-feature-copy { padding: 0 20px 22px; }
  .architecture-heading h2 { font-size: 2.8rem; }
  .architecture-layer { min-height: 0; }
  .architecture-layer .flow-arrow { top: auto; right: 50%; bottom: -19px; transform: translateX(50%); }
  .architecture-layer:nth-child(2) .flow-arrow { display: grid; }
  .outcome-card { border-radius: 24px; }
  .outcome-card h2 { font-size: 3rem; }
  .outcome-card > p { font-size: 0.84rem; }
  .outcome-actions { align-items: flex-start; flex-direction: column; }
}
</style>