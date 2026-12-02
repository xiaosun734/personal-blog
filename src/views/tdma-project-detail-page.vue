<template>
  <div ref="pageEl" class="tdma-detail-page">
    <HeaderComponent />

    <main class="content">
      <section class="detail-hero">
        <div class="container">
          <router-link to="/projects" class="back-link"><span>←</span>返回项目档案</router-link>

          <div class="hero-grid">
            <div class="hero-copy">
              <div class="hero-kicker-row">
                <span class="eyebrow">UAV SELF-ORGANIZING NETWORK</span>
                <span class="status-pill"><i></i>已完成</span>
                <span class="year-label">2026</span>
              </div>
              <h1>无人机 TDMA<em>自组网协议</em></h1>
              <p class="hero-subtitle">让无人机集群在没有固定基础设施时保持通信</p>
              <p class="hero-description">
                面向移动无人机集群设计单主站 TDMA 自组织网络协议，从自动选主、时隙分配到邻居发现、多跳路由和主站切换，构建一条可运行、可观察、可验证的通信链路。
              </p>
              <div class="tech-row"><span>C++</span><span>OMNeT++</span><span>INET</span><span>JavaScript</span></div>
            </div>

            <figure class="hero-cover">
              <div class="hero-cover-media"><img src="/projects/tdma-drone-mesh.jpg" alt="无人机 TDMA 自组网协议与控制面板总览" /></div>
              <figcaption><span>SIMULATION + CONTROL PANEL</span><span>PROTOCOL VERIFICATION</span></figcaption>
            </figure>
          </div>

          <div class="hero-facts">
            <div class="fact-item"><strong>200</strong><span>目标节点规模</span><small>移动集群演示</small></div>
            <div class="fact-item"><strong>100</strong><span>通信半径 / km</span><small>按三维距离判定链路</small></div>
            <div class="fact-item"><strong>07</strong><span>节点状态</span><small>完整生命周期状态机</small></div>
            <div class="fact-item"><strong>01</strong><span>主站不变量</span><small>同一网络只允许一个主站</small></div>
          </div>
        </div>
      </section>

      <section class="overview-section reveal-section">
        <div class="container overview-grid">
          <div class="section-index"><span>01 / OVERVIEW</span><i></i></div>
          <div class="overview-main">
            <span class="eyebrow">NETWORK FORMS IN MOTION</span>
            <h2>没有固定基站，<br />网络在移动中自己形成。</h2>
          </div>
          <div class="overview-copy">
            <p class="lead">节点开机后先监听空口，如果迟迟收不到同步信标，就按规则自举为主站；其他节点通过同步信标完成入网，并取得属于自己的发送时隙。</p>
            <p>当节点移动、链路变化或主站失效时，协议继续处理入网、退网、故障、换主和隔离报告，使整个网络始终保持统一 TDMA 帧网格与单一主站控制。</p>
          </div>
        </div>

        <div class="container principle-grid">
          <article><span>A</span><h3>自组织</h3><p>自动选主、冲突收敛、晚入网与主站接管，不依赖固定中心基础设施。</p></article>
          <article><span>B</span><h3>时隙化</h3><p>所有节点共享全局帧网格，只在自己的时隙内发送控制和业务消息。</p></article>
          <article><span>C</span><h3>可验证</h3><p>控制面板、2.5D 拓扑画面、事件日志和自动化测试共同验证协议行为。</p></article>
        </div>
      </section>

      <section class="protocol-section reveal-section">
        <div class="container">
          <header class="section-heading">
            <span class="section-number">02</span>
            <div><span class="eyebrow">PROTOCOL LIFECYCLE</span><h2>一个节点从开机，<br /><em>到融入整个网络。</em></h2></div>
            <p>协议把复杂的移动自组网过程拆成可观察的状态和事件。每个阶段都能在拓扑视图、控制面板或测试报告中找到对应结果。</p>
          </header>

          <div class="lifecycle">
            <article v-for="step in lifecycleSteps" :key="step.index" class="lifecycle-step">
              <span class="step-index">{{ step.index }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.description }}</p>
            </article>
          </div>

          <div class="protocol-diagrams">
            <article class="diagram-card">
              <div class="diagram-copy">
                <span class="diagram-label">STATE MACHINE</span>
                <h3>节点状态不是一条直线，而是一张可迁移的状态图。</h3>
                <p>离线节点上电后进入监听；如果监听超时会自举为主站，收到同步信标则通过入网流程进入从站运行。主站与从站之间支持接管和降级，从站长时间失联会进入报告状态。</p>
                <div class="diagram-points">
                  <span>离线 → 监听 → 入网中 → 从站</span>
                  <span>监听超时 → 主站</span>
                  <span>隔离超时 → 报告</span>
                </div>
              </div>
              <figure class="diagram-figure"><img src="/projects/tdma/node-state-transition.svg" alt="TDMA 节点状态转换图" /><figcaption>节点生命周期与主要状态迁移</figcaption></figure>
            </article>

            <article class="diagram-card diagram-card--reverse">
              <figure class="diagram-figure"><img src="/projects/tdma/tdma-frame-structure.svg" alt="TDMA 帧、时隙与保护间隔结构图" /><figcaption>200 个时隙构成 2.8 秒 TDMA 帧</figcaption></figure>
              <div class="diagram-copy">
                <span class="diagram-label">FRAME STRUCTURE</span>
                <h3>时间被切成可预测的帧、时隙和发送窗口。</h3>
                <p>一帧包含 200 个连续时隙，每个时隙 14 ms，总长度为 2.8 s。单时隙内部由前后各 2 ms 保护间隔和中间 10 ms 发送窗口组成，节点只在属于自己的时隙内发送。</p>
                <div class="diagram-points">
                  <span>200 slots × 14 ms = 2.8 s</span>
                  <span>2 ms guard + 10 ms TX + 2 ms guard</span>
                  <span>时隙空闲优先复用</span>
                </div>
              </div>
            </article>
          </div>

          <figure class="screenshot-frame screenshot-frame--network">
            <div class="screenshot-bar"><span></span><span></span><span></span><small>OMNET++ / NETWORK FORMATION</small></div>
            <img src="/projects/tdma/network-topology.jpg" alt="OMNeT++ 无人机 TDMA 网络拓扑与节点状态" />
            <figcaption><span>组网过程</span><span>主站 / 从站 / 入网中 / 离线 · 节点状态迁移</span></figcaption>
          </figure>

          <figure class="screenshot-frame screenshot-frame--followup">
            <div class="screenshot-bar"><span></span><span></span><span></span><small>OMNET++ / STABLE OPERATION</small></div>
            <img src="/projects/tdma/network-synchronized.jpg" alt="TDMA 网络稳定运行时的全网同步与消息广播" />
            <figcaption><span>网络稳定运行</span><span>单一主站 · 全网从站同步 · 周期性广播与持续消息流动</span></figcaption>
          </figure>
        </div>
      </section>

      <section class="mechanism-section reveal-section">
        <div class="container">
          <header class="section-heading">
            <span class="section-number">03</span>
            <div><span class="eyebrow">CORE MECHANISMS</span><h2>协议不只是按时发送，<br /><em>还要处理整个网络的变化。</em></h2></div>
            <p>这些机制共同保证移动集群在网络拓扑持续变化时，仍能完成入网、路由、故障恢复和控制消息传递。</p>
          </header>

          <div class="mechanism-grid">
            <article v-for="mechanism in mechanisms" :key="mechanism.title" class="mechanism-card">
              <span class="card-index">{{ mechanism.index }}</span>
              <div><h3>{{ mechanism.title }}</h3><p>{{ mechanism.description }}</p><div class="mini-tags"><span v-for="tag in mechanism.tags" :key="tag">{{ tag }}</span></div></div>
            </article>
          </div>
        </div>
      </section>

      <section class="panel-section reveal-section">
        <div class="container">
          <header class="section-heading">
            <span class="section-number">04</span>
            <div><span class="eyebrow">CONTROL & VERIFICATION</span><h2>控制面板不是演示壳，<br /><em>而是协议验证工具。</em></h2></div>
            <p>操作者可以逐个控制节点、设置位置和方向、注入故障或强制换主，并发送端到端业务消息，随后从状态表和拓扑画面确认结果。</p>
          </header>

          <figure class="screenshot-frame screenshot-frame--panel">
            <div class="screenshot-bar"><span></span><span></span><span></span><small>TDMA MANUAL CONTROL PANEL</small></div>
            <img src="/projects/tdma/control-panel.jpg" alt="无人机 TDMA 自组网手动控制面板" />
            <figcaption><span>手动控制面板</span><span>节点状态 · 移动控制 · 位置设置 · 业务消息 · 故障注入</span></figcaption>
          </figure>

          <div class="panel-features">
            <article v-for="feature in panelFeatures" :key="feature.title">
              <span>{{ feature.index }}</span><div><h3>{{ feature.title }}</h3><p>{{ feature.description }}</p></div>
            </article>
          </div>
        </div>
      </section>

      <section class="architecture-section reveal-section">
        <div class="container">
          <header class="architecture-heading">
            <div><span class="eyebrow">IMPLEMENTATION</span><h2>从协议核心，<br />到可视化与测试。</h2></div>
            <p>仿真运行、控制服务、可视化器和自动测试控制器彼此分离，但通过清晰的状态快照与命令队列协同工作。</p>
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
          <h2>让移动中的集群，<br />仍然像一张有序的网络。</h2>
          <p>项目完整覆盖组网、时隙、拓扑、路由、节点生命周期、主站切换、控制面板与自动化验证，形成一套可以运行和解释的无人机 TDMA 协议原型。</p>
          <div class="outcome-actions"><router-link to="/projects" class="primary-action">返回项目档案<span>↗</span></router-link><span class="outcome-note">COMMERCIAL PROJECT · 2026</span></div>
        </div>
      </section>
    </main>
  </div>
</template>
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import HeaderComponent from '@/components/header-component.vue'

interface LifecycleStep { index: string; title: string; description: string }
interface Mechanism { index: string; title: string; description: string; tags: string[] }
interface PanelFeature { index: string; title: string; description: string }
interface ArchitectureLayer { index: string; label: string; title: string; tags: string[] }

const pageEl = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const lifecycleSteps: LifecycleStep[] = [
  { index: '01', title: '监听与自举', description: '节点开机后等待同步信标；监听超时后按编号顺序自举为主站。' },
  { index: '02', title: '同步与入网', description: '从站接收同步信标并提交入网申请，主站分配最低可用时隙。' },
  { index: '03', title: '时隙运行', description: '所有节点对齐同一全局帧网格，只在自己的时隙发送控制与业务消息。' },
  { index: '04', title: '邻居与拓扑', description: '通过 HELLO 发现双向链路，并周期性泛洪拓扑变化。' },
  { index: '05', title: '路由与转发', description: '基于对称链路图执行广度优先最短跳路由，逐跳完成数据传递。' },
  { index: '06', title: '换主与恢复', description: '主站失效或主动交接时，按同步邻居快照排名完成接管与村民收敛。' }
]

const mechanisms: Mechanism[] = [
  { index: '01', title: '自动选主与双主收敛', description: '监听超时后自举，两个主站相遇时由小编号节点胜出，另一侧降级并接受统一帧表。', tags: ['自动选主', '低编号胜出', '单主不变量'] },
  { index: '02', title: '入网与时隙分配', description: '主站广播时隙归属表，新节点按最低空闲时隙入网，并通过重试、超时和撤销处理异常。', tags: ['同步信标', '空时隙分配', '时隙回收'] },
  { index: '03', title: '邻居、拓扑与路由', description: '使用对称 HELLO 链路构建网络图，拓扑变化触发刷新，路由按需执行最短跳搜索。', tags: ['HELLO', '拓扑泛洪', 'BFS 路由'] },
  { index: '04', title: '多跳业务数据', description: '节点逐跳重算路由，每个时隙最多发送一个业务包，并在链路失效时重新寻找路径。', tags: ['多跳转发', '去重', '生存跳数'] },
  { index: '05', title: '故障、退网与隔离', description: '节点可主动退网或注入故障；与全网失联时进入报告状态，等待人工处置，而不是盲目自判。', tags: ['故障恢复', '隔离报告', '生命周期'] },
  { index: '06', title: '移动与链路判定', description: '实时读取节点三维位置，根据距离判断链路可达和通信范围，支持随机移动、冻结和手动位置。', tags: ['三维距离', '移动模型', '链路可达'] },
  { index: '07', title: '主站切换与接管', description: '主站故障时，以最后同步的邻居数快照进行排名；换主公告与确认保证网络平滑过渡。', tags: ['故障接管', '主动换主', '行为确认'] },
  { index: '08', title: '可视化与自动验证', description: '2.5D 拓扑画面展示节点状态和消息动画，测试控制器按用例驱动命令、等待状态并输出断言结果。', tags: ['2.5D 画布', '事件日志', '自动测试'] }
]

const panelFeatures: PanelFeature[] = [
  { index: '01', title: '节点控制', description: '启动、关闭、故障、恢复、退网、强制换主与回听，覆盖协议主要生命周期。' },
  { index: '02', title: '移动与位置', description: '停止或恢复移动、修改方向和坐标，用于构造链路变化和移动拓扑场景。' },
  { index: '03', title: '业务消息', description: '选择源节点和目标节点发送端到端消息，验证多跳路由与转发结果。' },
  { index: '04', title: '状态回读', description: '实时显示节点状态、时隙、邻居数、位置和仿真时间，命令执行后可立即核对反馈。' }
]

const architectureLayers: ArchitectureLayer[] = [
  { index: '01', label: 'PROTOCOL', title: '协议核心', tags: ['NodeStateMachine', 'TdmaMac', 'MasterController', 'RouteTable'] },
  { index: '02', label: 'SIMULATION', title: '仿真运行层', tags: ['OMNeT++', 'INET', '移动模型', '消息调度'] },
  { index: '03', label: 'CONTROL', title: '控制与可视化', tags: ['HTTP 控制面板', '命令队列', '状态快照', '2.5D 画布'] },
  { index: '04', label: 'VERIFY', title: '验证与测试', tags: ['事件日志', '指标采样', '自动测试', '断言报告'] }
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
.tdma-detail-page { min-height: 100vh; color: var(--ink); background: transparent; }
.container { width: min(1180px, calc(100% - 48px)); margin: 0 auto; }
.detail-hero { padding: 132px 0 74px; }
.back-link { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 34px; color: var(--muted); font-size: 0.75rem; font-weight: 650; text-decoration: none; transition: color 0.3s ease, gap 0.4s var(--ease-out); }
.back-link span { transition: transform 0.4s var(--ease-out); }
.back-link:hover { gap: 14px; color: var(--ink); }
.back-link:hover span { transform: translateX(-3px); }
.hero-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(38px, 6vw, 76px); align-items: center; }
.hero-copy { animation: hero-in 1s var(--ease-out) both; }
.hero-kicker-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 20px; }
.eyebrow { display: block; color: #4b83e8; font-size: 0.62rem; font-weight: 750; letter-spacing: 0.2em; }
.status-pill { display: inline-flex; align-items: center; gap: 7px; padding: 5px 9px; border: 1px solid rgba(75, 131, 232, 0.14); border-radius: 999px; background: rgba(75, 131, 232, 0.07); color: #356dcc; font-size: 0.59rem; font-weight: 700; }
.status-pill i { width: 6px; height: 6px; border-radius: 50%; background: #4b83e8; box-shadow: 0 0 0 4px rgba(75, 131, 232, 0.1); }
.year-label { color: var(--muted-light); font-family: var(--font-display); font-size: 0.95rem; }
.hero-copy h1 { margin: 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(3.5rem, 6.3vw, 6.1rem); font-weight: 500; letter-spacing: -0.06em; line-height: 0.98; }
.hero-copy h1 em { display: block; background: linear-gradient(105deg, #234fae 5%, #4b83e8 55%, #45b7ca 100%); -webkit-background-clip: text; background-clip: text; color: transparent; font-style: normal; }
.hero-subtitle { margin: 24px 0 0; color: var(--ink-soft); font-size: 1rem; font-weight: 650; }
.hero-description { margin: 18px 0 0; color: var(--muted); font-size: 0.91rem; line-height: 1.85; }
.tech-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 28px; }
.tech-row span { padding: 7px 10px; border: 1px solid rgba(16, 24, 40, 0.08); border-radius: 999px; background: rgba(255, 255, 255, 0.42); color: var(--muted); font-size: 0.63rem; font-weight: 650; }
.hero-cover { margin: 0; animation: hero-cover-in 1.1s var(--ease-out) 0.12s both; }
.hero-cover-media { overflow: hidden; border: 8px solid rgba(255, 255, 255, 0.66); border-radius: 30px; background: #06101e; box-shadow: 0 42px 100px rgba(17, 29, 49, 0.19), inset 0 1px 0 rgba(255, 255, 255, 0.9); transform: perspective(1200px) rotateY(-2.1deg) rotateX(1deg); transition: transform 0.8s var(--ease-out), box-shadow 0.7s ease; }
.hero-cover:hover .hero-cover-media { box-shadow: 0 52px 120px rgba(17, 29, 49, 0.25); transform: perspective(1200px) rotateY(0) rotateX(0) translateY(-5px); }
.hero-cover img { display: block; width: 100%; height: auto; }
.hero-cover figcaption { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 12px 6px 0; color: var(--muted-light); font-size: 0.53rem; font-weight: 750; letter-spacing: 0.14em; }
.hero-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 58px; }
.fact-item { padding: 18px 19px; border: 1px solid rgba(255, 255, 255, 0.78); border-radius: 18px; background: rgba(255, 255, 255, 0.46); box-shadow: 0 14px 38px rgba(30, 42, 68, 0.055); }
.fact-item strong, .fact-item span, .fact-item small { display: block; }
.fact-item strong { color: var(--ink); font-family: var(--font-display); font-size: 2.3rem; font-weight: 500; letter-spacing: -0.05em; line-height: 1; }
.fact-item span { margin-top: 9px; color: var(--ink-soft); font-size: 0.72rem; font-weight: 650; }
.fact-item small { margin-top: 5px; color: var(--muted-light); font-size: 0.58rem; line-height: 1.5; }
.reveal-section { opacity: 0; filter: blur(7px); transform: translateY(34px); transition: opacity 0.85s ease, filter 0.85s var(--ease-out), transform 0.95s var(--ease-out); }
.reveal-section.is-visible { opacity: 1; filter: blur(0); transform: translateY(0); }
.overview-section { padding: 88px 0 78px; }
.overview-grid { display: grid; grid-template-columns: 120px minmax(0, 1.1fr) minmax(300px, 0.9fr); gap: 34px; align-items: start; padding-bottom: 54px; border-bottom: 1px solid var(--line); }
.section-index { display: flex; align-items: center; gap: 12px; padding-top: 7px; color: var(--muted-light); font-size: 0.56rem; font-weight: 750; letter-spacing: 0.14em; }
.section-index i { flex: 1; height: 1px; background: var(--line-strong); }
.overview-main h2 { margin: 13px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.9rem, 5vw, 4.8rem); font-weight: 500; letter-spacing: -0.05em; line-height: 1.07; }
.overview-copy { padding-top: 7px; color: var(--muted); font-size: 0.9rem; line-height: 1.85; }
.overview-copy p { margin: 0 0 17px; }
.overview-copy .lead { color: var(--ink-soft); font-size: 1.04rem; line-height: 1.75; }
.principle-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 44px; }
.principle-grid article { padding: 24px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 21px; background: rgba(255, 255, 255, 0.47); box-shadow: 0 15px 42px rgba(30, 42, 68, 0.055); }
.principle-grid span { color: #4b83e8; font-family: var(--font-display); font-size: 1.5rem; }
.principle-grid h3 { margin: 15px 0 8px; color: var(--ink); font-size: 1rem; font-weight: 680; }
.principle-grid p { margin: 0; color: var(--muted); font-size: 0.81rem; line-height: 1.7; }
.protocol-section, .mechanism-section, .panel-section { padding: 94px 0 104px; }
.protocol-section { background: linear-gradient(180deg, rgba(235, 242, 255, 0.42), rgba(255, 255, 255, 0.08)); border-top: 1px solid rgba(75, 131, 232, 0.08); border-bottom: 1px solid rgba(75, 131, 232, 0.08); }
.section-heading { display: grid; grid-template-columns: 94px minmax(0, 1.05fr) minmax(280px, 0.7fr); gap: 34px; align-items: end; margin-bottom: 38px; }
.section-number { color: rgba(16, 24, 40, 0.17); font-family: var(--font-display); font-size: 5.3rem; font-weight: 500; letter-spacing: -0.07em; line-height: 0.8; }
.section-heading h2 { margin: 12px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.9rem, 5.2vw, 4.9rem); font-weight: 500; letter-spacing: -0.055em; line-height: 1.02; }
.section-heading h2 em { color: #356dcc; font-style: normal; }
.section-heading > p { margin: 0 0 6px; color: var(--muted); font-size: 0.88rem; line-height: 1.85; }.lifecycle { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 18px; }
.lifecycle-step { position: relative; min-height: 170px; padding: 21px; border: 1px solid rgba(255, 255, 255, 0.84); border-radius: 19px; background: rgba(255, 255, 255, 0.5); }
.lifecycle-step::after { content: '→'; position: absolute; top: 24px; right: -18px; z-index: 2; display: grid; width: 26px; height: 26px; place-items: center; border: 1px solid var(--line); border-radius: 50%; background: var(--paper); color: var(--muted-light); font-size: 0.7rem; }
.lifecycle-step:nth-child(3n)::after, .lifecycle-step:last-child::after { display: none; }
.protocol-diagrams { display: grid; gap: 14px; margin-bottom: 18px; }
.diagram-card { display: grid; grid-template-columns: minmax(260px, 0.72fr) minmax(0, 1.28fr); gap: 24px; align-items: center; padding: 20px; border: 1px solid rgba(255, 255, 255, 0.84); border-radius: 22px; background: rgba(255, 255, 255, 0.52); box-shadow: 0 18px 48px rgba(30, 42, 68, 0.06); }
.diagram-card--reverse { grid-template-columns: minmax(0, 1.28fr) minmax(260px, 0.72fr); }
.diagram-copy { padding: 10px 8px; }
.diagram-label { color: #4b83e8; font-size: 0.55rem; font-weight: 750; letter-spacing: 0.16em; }
.diagram-copy h3 { margin: 10px 0 11px; color: var(--ink); font-size: 1.08rem; font-weight: 680; line-height: 1.45; }
.diagram-copy > p { margin: 0; color: var(--muted); font-size: 0.79rem; line-height: 1.75; }
.diagram-points { display: grid; gap: 6px; margin-top: 16px; }
.diagram-points span { padding: 6px 8px; border: 1px solid rgba(75, 131, 232, 0.09); border-radius: 9px; background: rgba(75, 131, 232, 0.045); color: var(--ink-soft); font-size: 0.61rem; }
.diagram-figure { margin: 0; overflow: hidden; border: 1px solid rgba(16, 24, 40, 0.07); border-radius: 16px; background: #f7f9fc; }
.diagram-figure img { display: block; width: 100%; height: auto; }
.diagram-figure figcaption { padding: 9px 12px; border-top: 1px solid rgba(16, 24, 40, 0.06); color: var(--muted-light); font-size: 0.55rem; text-align: center; }
.step-index { color: #4b83e8; font-family: var(--font-display); font-size: 1.35rem; }
.lifecycle-step h3 { margin: 15px 0 8px; color: var(--ink); font-size: 0.95rem; font-weight: 680; }
.lifecycle-step p { margin: 0; color: var(--muted); font-size: 0.78rem; line-height: 1.7; }
.screenshot-frame { margin: 0; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.72); border-radius: 24px; background: #09111e; box-shadow: 0 30px 80px rgba(18, 30, 52, 0.17); }
.screenshot-bar { display: flex; align-items: center; gap: 6px; padding: 11px 14px; border-bottom: 1px solid rgba(255, 255, 255, 0.07); color: rgba(255, 255, 255, 0.38); }
.screenshot-bar span { width: 6px; height: 6px; border-radius: 50%; background: rgba(255, 255, 255, 0.2); }
.screenshot-bar span:first-child { background: #ff8b7c; }
.screenshot-bar span:nth-child(2) { background: #e8c660; }
.screenshot-bar span:nth-child(3) { background: #69c996; }
.screenshot-bar small { margin-left: 8px; font-size: 0.5rem; font-weight: 750; letter-spacing: 0.14em; }
.screenshot-frame img { display: block; width: 100%; height: auto; }
.screenshot-frame figcaption { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 15px 18px; border-top: 1px solid rgba(255, 255, 255, 0.07); color: rgba(255, 255, 255, 0.66); font-size: 0.67rem; }
.screenshot-frame figcaption span:first-child { color: rgba(255, 255, 255, 0.92); font-weight: 650; }
.screenshot-frame figcaption span:last-child { color: rgba(255, 255, 255, 0.4); font-size: 0.58rem; }
.screenshot-frame--followup { margin-top: 16px; }
.mechanism-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.mechanism-card { display: flex; min-height: 185px; gap: 20px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 20px; background: rgba(255, 255, 255, 0.47); box-shadow: 0 15px 42px rgba(30, 42, 68, 0.05); transition: transform 0.45s var(--ease-out), box-shadow 0.45s ease; }
.mechanism-card:hover { box-shadow: 0 24px 56px rgba(30, 42, 68, 0.09); transform: translateY(-4px); }
.card-index { color: var(--muted-light); font-family: var(--font-display); font-size: 1.45rem; line-height: 1; }
.mechanism-card h3 { margin: 0 0 9px; color: var(--ink); font-size: 1rem; font-weight: 680; }
.mechanism-card p { margin: 0; color: var(--muted); font-size: 0.81rem; line-height: 1.72; }
.mini-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 17px; }
.mini-tags span { padding: 5px 7px; border: 1px solid rgba(16, 24, 40, 0.07); border-radius: 999px; background: rgba(255, 255, 255, 0.38); color: var(--muted); font-size: 0.56rem; }
.panel-section { background: linear-gradient(180deg, rgba(235, 244, 250, 0.38), rgba(255, 255, 255, 0.08)); border-bottom: 1px solid rgba(53, 87, 245, 0.08); }
.screenshot-frame--panel { margin-bottom: 18px; }
.panel-features { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.panel-features article { display: flex; gap: 14px; padding: 20px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 18px; background: rgba(255, 255, 255, 0.47); }
.panel-features article > span { color: #4b83e8; font-family: var(--font-display); font-size: 1.15rem; }
.panel-features h3 { margin: 0 0 7px; color: var(--ink); font-size: 0.88rem; font-weight: 680; }
.panel-features p { margin: 0; color: var(--muted); font-size: 0.72rem; line-height: 1.65; }
.architecture-section { padding: 92px 0 104px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: rgba(255, 255, 255, 0.18); }
.architecture-heading { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 0.55fr); gap: 54px; align-items: end; margin-bottom: 38px; }
.architecture-heading h2 { margin: 12px 0 0; color: var(--ink); font-family: var(--font-display); font-size: clamp(2.8rem, 5vw, 4.6rem); font-weight: 500; letter-spacing: -0.05em; line-height: 1.05; }
.architecture-heading > p { margin: 0 0 6px; color: var(--muted); font-size: 0.87rem; line-height: 1.85; }
.architecture-flow { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.architecture-layer { position: relative; min-height: 190px; padding: 22px; border: 1px solid rgba(255, 255, 255, 0.82); border-radius: 20px; background: rgba(255, 255, 255, 0.48); box-shadow: 0 15px 40px rgba(30, 42, 68, 0.055); }
.layer-top { display: flex; align-items: center; justify-content: space-between; }
.layer-top span { color: #4b83e8; font-family: var(--font-display); font-size: 1.1rem; }
.layer-top small { color: var(--muted-light); font-size: 0.52rem; font-weight: 750; letter-spacing: 0.13em; }
.architecture-layer h3 { margin: 30px 0 15px; color: var(--ink); font-size: 1rem; font-weight: 680; }
.layer-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.layer-tags span { padding: 5px 7px; border: 1px solid rgba(16, 24, 40, 0.07); border-radius: 999px; background: rgba(255, 255, 255, 0.38); color: var(--muted); font-size: 0.56rem; }
.flow-arrow { position: absolute; top: 50%; right: -18px; z-index: 2; display: grid; width: 24px; height: 24px; place-items: center; border: 1px solid var(--line); border-radius: 50%; background: var(--paper); color: var(--muted-light); font-size: 0.68rem; font-style: normal; transform: rotate(-90deg); }
.outcome-section { padding: 90px 0 110px; }
.outcome-card { position: relative; overflow: hidden; padding: clamp(38px, 6vw, 70px); border-radius: 30px; background: radial-gradient(circle at 88% 18%, rgba(78, 139, 240, 0.24), transparent 30%), radial-gradient(circle at 10% 90%, rgba(62, 189, 191, 0.15), transparent 32%), #0c1728; color: #fff; box-shadow: 0 40px 100px rgba(17, 24, 39, 0.2); }
.outcome-card .eyebrow { color: #83c4ff; }
.outcome-card h2 { margin: 14px 0 0; font-family: var(--font-display); font-size: clamp(3rem, 6vw, 5.5rem); font-weight: 500; letter-spacing: -0.055em; line-height: 1.02; }
.outcome-card > p { max-width: 700px; margin: 25px 0 0; color: rgba(255, 255, 255, 0.55); font-size: 0.9rem; line-height: 1.9; }
.outcome-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; margin-top: 34px; }
.primary-action { display: inline-flex; align-items: center; gap: 13px; padding: 10px 12px 10px 18px; border-radius: 999px; background: #fff; color: #0c1728; font-size: 0.78rem; font-weight: 650; text-decoration: none; }
.primary-action span { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 50%; background: #0c1728; color: #fff; }
.outcome-note { color: rgba(255, 255, 255, 0.38); font-size: 0.54rem; font-weight: 750; letter-spacing: 0.16em; }
@keyframes hero-in { from { opacity: 0; transform: translateY(20px); filter: blur(8px); } to { opacity: 1; transform: translateY(0); filter: blur(0); } }
@keyframes hero-cover-in { from { opacity: 0; transform: translateY(25px) scale(0.97); filter: blur(8px); } to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }@media (prefers-reduced-motion: reduce) {
  .hero-copy, .hero-cover { animation: none; }
  .reveal-section { opacity: 1; filter: none; transform: none; transition: none; }
  .hero-cover-media, .mechanism-card { transition: none; }
}
@media (max-width: 980px) {
  .hero-grid { grid-template-columns: 1fr; }
  .hero-copy { max-width: 760px; }
  .hero-cover { margin-top: 12px; }
  .hero-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .overview-grid { grid-template-columns: 70px minmax(0, 1fr); }
  .overview-copy { grid-column: 2; }
  .principle-grid { grid-template-columns: 1fr; }
  .section-heading { grid-template-columns: 70px minmax(0, 1fr); }
  .section-heading > p { grid-column: 2; max-width: 620px; }
  .panel-features { grid-template-columns: repeat(2, minmax(0, 1fr)); }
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
  .overview-section, .protocol-section, .mechanism-section, .panel-section, .architecture-section, .outcome-section { padding-top: 64px; padding-bottom: 70px; }
  .overview-grid { grid-template-columns: 1fr; gap: 22px; padding-bottom: 44px; }
  .section-index { padding-top: 0; }
  .overview-copy { grid-column: auto; }
  .overview-main h2 { font-size: 2.8rem; }
  .section-heading { grid-template-columns: 1fr; gap: 17px; margin-bottom: 28px; }
  .section-number { font-size: 3.8rem; }
  .section-heading h2 { font-size: 2.8rem; }
  .section-heading > p { grid-column: auto; font-size: 0.84rem; }
  .lifecycle, .mechanism-grid, .panel-features, .architecture-flow { grid-template-columns: 1fr; }
  .diagram-card, .diagram-card--reverse { grid-template-columns: 1fr; gap: 16px; padding: 16px; }
  .diagram-copy { padding: 6px 4px 2px; }
  .lifecycle-step::after { top: auto; right: 50%; bottom: -18px; transform: translateX(50%) rotate(90deg); }
  .lifecycle-step:nth-child(3n)::after { display: grid; }
  .lifecycle-step:last-child::after { display: none; }
  .screenshot-frame { border-radius: 18px; }
  .screenshot-bar { padding: 9px 11px; }
  .screenshot-frame figcaption { align-items: flex-start; flex-direction: column; gap: 4px; padding: 12px 13px; }
  .mechanism-card { min-height: 0; gap: 15px; padding: 19px; }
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