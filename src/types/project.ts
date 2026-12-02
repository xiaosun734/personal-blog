export type ProjectCategory = '商业项目' | 'Web 应用' | '游戏作品' | '开发工具' | '创意实验'

export type ProjectStatus = '已交付' | '已上线' | '持续更新' | '已完成' | '实验中' | '维护中'

export type ProjectVisual = 'agri-iot' | 'tdma-mesh' | 'double-zero' | 'aurora' | 'pulse' | 'atlas' | 'terminal' | 'prism' | 'journal'

export interface Project {
  id: string
  name: string
  subtitle: string
  description: string
  category: ProjectCategory
  year: string
  status: ProjectStatus
  tech: string[]
  href?: string
  repo?: string
  detailPath?: string
  cover?: string
  featured?: boolean
  accent: string
  accentSoft: string
  visual: ProjectVisual
}