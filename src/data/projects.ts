import type { Project } from '@/types/project'

/**
 * 项目展示数据
 *
 * 替换这里的示例内容即可更新页面：
 * - href：线上演示地址，留空则不显示「在线预览」
 * - repo：源码地址，留空则不显示「查看源码」
 * - cover：项目封面图，放在 public/ 下时使用以 / 开头的路径
 * - featured：是否作为首屏大卡片展示
 * - visual：没有封面时使用的 CSS 预览视觉风格
 */
export const projects: Project[] = [
  {
    id: 'smart-agriculture-livestock',
    name: '智慧农业与畜牧物联网',
    subtitle: '农业养殖一体化综合管控平台',
    description: '面向农业与畜牧场景的商业化物联网平台，整合农业环境监测、设备接入、远程控制、移动端语音操作、牲畜 AI 问诊，以及畜牧档案、草场监测、3D 牧场和来源追踪等业务。',
    category: '商业项目',
    year: '2026',
    status: '已交付',
    tech: ['Vue 3', 'Go', 'Three.js', 'uni-app', 'MySQL', 'MongoDB'],
    detailPath: '/projects/smart-agriculture-livestock',
    cover: '/projects/smart-agriculture-livestock.jpg',
    featured: true,
    accent: '#167d5e',
    accentSoft: '#c1eadf',
    visual: 'agri-iot'
  },
  {
    id: 'tdma-uav-mesh',
    name: '无人机 TDMA 自组网',
    subtitle: '面向无人机集群的移动自组织通信协议',
    description: '设计并实现单主站 TDMA 自组网协议，支持自动选主、节点入网、时隙分配、邻居发现、多跳路由、换主与故障恢复。配套网页控制面板可控制节点状态、位置和方向，发送业务消息并验证协议运行结果。',
    category: '商业项目',
    year: '2026',
    status: '已完成',
    tech: ['C++', 'OMNeT++', 'INET', 'JavaScript'],
    detailPath: '/projects/tdma-uav-mesh',
    cover: '/projects/tdma-drone-mesh.jpg',
    featured: false,
    accent: '#4b83e8',
    accentSoft: '#c8dcff',
    visual: 'tdma-mesh'
  },
  {
    id: 'double-or-zero',
    name: 'Double or Zero',
    subtitle: '点击翻倍、见好就收的轻量摸鱼游戏',
    description: '每一次点击都可能让数字翻倍，也可能瞬间归零。随着连胜增加，失败概率会持续升高，玩家需要在风险和收益之间判断何时收手。项目包含本地存档、每日挑战、金币经济、勋章系统与联机排行榜。',
    category: '游戏作品',
    year: '2026',
    status: '已上线',
    tech: ['TypeScript', 'Vite', 'Node.js', 'SQLite'],
    href: 'https://double-or-zero-phi.vercel.app/',
    cover: '/projects/double-or-zero.png',
    featured: false,
    accent: '#7b61ff',
    accentSoft: '#b9f0ef',
    visual: 'double-zero'
  }
]

export const projectCategories = ['全部', '商业项目', 'Web 应用', '游戏作品', '开发工具', '创意实验'] as const