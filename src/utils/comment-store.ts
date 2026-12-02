import { request } from '@/utils/request'
import type { Comment } from '@/types/comment'

interface CommentsResponse {
  comments: Comment[]
}

/** 获取某篇文章的所有评论 */
export async function getComments(articleId: number): Promise<Comment[]> {
  try {
    const data = await request<CommentsResponse>({
      url: '/comments',
      params: { articleId }
    })
    return data.comments ?? []
  } catch {
    // 请求层已经统一弹过错误 toast，这里返回空数组保证页面还能正常渲染
    return []
  }
}

interface CreateCommentResponse {
  comment: Comment
}

/** 发表评论（token 由请求拦截器自动注入） */
export async function createComment(articleId: number, content: string): Promise<Comment> {
  const data = await request<CreateCommentResponse>({
    url: '/comments',
    method: 'POST',
    data: { articleId, content },
    // 错误要显示在表单 textarea 下方，不用全局 toast
    skipErrorToast: true
  })
  return data.comment
}
