import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) {
    console.error('❌ 未找到 .env 文件')
    process.exit(1)
  }

  const content = readFileSync(envPath, 'utf-8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue

    const key = trimmed.slice(0, eqIdx).trim()
    const value = trimmed.slice(eqIdx + 1).trim()
    if (!process.env[key]) {
      process.env[key] = value
    }
  }
}

loadEnv()

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ 请在 .env 文件中配置 SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const [, , flag, value] = process.argv

if (!flag || !value || !['--id', '--title'].includes(flag)) {
  console.log('用法:')
  console.log('  node scripts/soft-delete-article.mjs --id 6')
  console.log('  node scripts/soft-delete-article.mjs --title "测试文章"')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

const now = new Date().toISOString()
let query = supabase
  .from('articles')
  .update({ deleted_at: now })
  .is('deleted_at', null)
  .select('id, title')

query = flag === '--id'
  ? query.eq('id', Number(value))
  : query.eq('title', value)

const { data, error } = await query

if (error) {
  const missingDeletedAt = error.code === '42703'
    || error.code === 'PGRST204'
    || /deleted_at.*schema cache/i.test(error.message)

  if (missingDeletedAt) {
    console.error('❌ articles.deleted_at 字段不存在，请先执行 supabase/migrations/20261202000000_add_article_soft_delete.sql')
  } else {
    console.error('❌ 软删除失败:', error.message)
  }
  process.exitCode = 1
} else if (!data?.length) {
  console.log('ℹ️ 没有找到需要软删除的文章，可能已经删除。')
} else {
  console.log(`✅ 已软删除 ${data.length} 篇文章:`)
  for (const article of data) {
    console.log(`   - id=${article.id}  ${article.title}`)
  }
}
