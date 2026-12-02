import type { IncomingMessage, ServerResponse } from 'http'
import { parse as parseUrl } from 'url'
import { getSupabase } from '../lib/supabase.js'

const ARTICLE_FIELDS = 'id, title, author, "desc", date, category, content'
const ARTICLE_SUMMARY_FIELDS = 'id, title, author, "desc", date, category'
const SOFT_DELETE_MIGRATION = 'supabase/migrations/20261202000000_add_article_soft_delete.sql'

interface SupabaseErrorLike {
  code?: string
  message?: string
}

function isMissingDeletedAtColumn(error: SupabaseErrorLike | null): boolean {
  return error?.code === '42703' && Boolean(error.message?.includes('deleted_at'))
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const { query } = parseUrl(req.url || '', true)
  const id = query.id ? Number(query.id) : null
  const category = query.category as string | undefined

  const supabase = getSupabase()

  // 单篇文章详情
  if (id) {
    let result = await supabase
      .from('articles')
      .select(ARTICLE_FIELDS)
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    // 兼容尚未执行软删除迁移的数据库，避免整个文章页因缺列而不可用。
    if (isMissingDeletedAtColumn(result.error)) {
      console.warn(`[api/articles] articles.deleted_at 不存在，已临时忽略软删除过滤。请执行 ${SOFT_DELETE_MIGRATION}`)
      result = await supabase
        .from('articles')
        .select(ARTICLE_FIELDS)
        .eq('id', id)
        .single()
    }

    const { data: article, error } = result

    if (error || !article) {
      if (error) console.error('[api/articles] Failed to fetch article:', error)
      res.statusCode = 404
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: 'Article not found' }))
      return
    }
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'public, s-maxage=60')
    res.end(JSON.stringify({ article }))
    return
  }

  const buildListQuery = (filterDeleted: boolean) => {
    let queryBuilder = supabase
      .from('articles')
      .select(ARTICLE_SUMMARY_FIELDS)
      .order('id', { ascending: true })

    if (filterDeleted) {
      queryBuilder = queryBuilder.is('deleted_at', null)
    }
    if (category) {
      queryBuilder = queryBuilder.eq('category', category)
    }

    return queryBuilder
  }

  let result = await buildListQuery(true)

  // 同上：迁移执行前仍能读取文章，迁移执行后自动启用软删除过滤。
  if (isMissingDeletedAtColumn(result.error)) {
    console.warn(`[api/articles] articles.deleted_at 不存在，已临时忽略软删除过滤。请执行 ${SOFT_DELETE_MIGRATION}`)
    result = await buildListQuery(false)
  }

  const { data: articles, error } = result

  if (error) {
    console.error('[api/articles] Failed to fetch articles:', error)
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'Failed to fetch articles' }))
    return
  }

  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'public, s-maxage=60')
  res.end(JSON.stringify({ articles }))
}
