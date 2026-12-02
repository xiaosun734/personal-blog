<template>
  <div class="comment-section">
    <h2 class="section-title">评论</h2>

    <!-- ====== 已登录：评论表单 ====== -->
    <form v-if="isAuthenticated" class="comment-form" @submit.prevent="handleSubmit">
      <!-- 当前用户信息条 -->
      <div class="current-user-bar">
        <div class="comment-avatar" :style="{ backgroundColor: avatarColor(user?.username || '') }">
          {{ userInitial }}
        </div>
        <span class="current-user-name">{{ user?.username }}</span>
      </div>

      <div class="form-group">
        <textarea
          id="comment-content"
          v-model="form.content"
          class="form-textarea"
          rows="4"
          placeholder="写下你的想法…"
          maxlength="500"
        ></textarea>
        <div class="textarea-footer">
          <p v-if="errors.content" class="form-error">{{ errors.content }}</p>
          <span class="char-count">{{ form.content.length }}/500</span>
        </div>
      </div>

      <button type="submit" class="submit-btn" :disabled="submitting">
        {{ submitting ? '提交中…' : '发布评论' }}
      </button>
    </form>

    <!-- ====== 未登录：登录提示 ====== -->
    <div v-else class="login-prompt">
      <div class="login-prompt-icon">🔒</div>
      <p class="login-prompt-text">请登录后发表评论</p>
      <button type="button" class="login-prompt-btn" @click="openAuthModal('login')">
        去登录
      </button>
    </div>

    <!-- ====== 评论列表 ====== -->
    <div class="comment-divider"></div>

    <div v-if="comments.length === 0" class="empty-state">
      <div class="empty-icon">💬</div>
      <p>暂无评论，来说两句吧</p>
    </div>

    <ul v-else class="comment-list">
      <li
        v-for="comment in comments"
        :key="comment.id"
        class="comment-item"
      >
        <div class="comment-avatar" :style="{ backgroundColor: avatarColor(comment.nickname) }">
          {{ comment.nickname.charAt(0).toUpperCase() }}
        </div>

        <div class="comment-body">
          <div class="comment-header">
            <span class="comment-nickname">{{ comment.nickname }}</span>
            <span class="comment-date">{{ formatDate(comment.date) }}</span>
          </div>
          <p class="comment-content">{{ comment.content }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import type { Comment } from '@/types/comment'
import { createComment, getComments } from '@/utils/comment-store'
import { ApiError } from '@/utils/request'
import { toast } from '@/composables/useToast'
import { formatDate } from '@/utils/format'
import { useAuth } from '@/composables/useAuth'

const props = defineProps<{
  articleId: number
}>()

const { isAuthenticated, user, openAuthModal } = useAuth()

const comments = ref<Comment[]>([])

// ---- 用户信息 ----
const userInitial = computed(() => {
  if (!user.value) return '?'
  return user.value.username.charAt(0).toUpperCase()
})

// ---- 表单 ----
const initialForm = { content: '' }
const form = reactive({ ...initialForm })
const errors = reactive({ content: '' })
const submitting = ref(false)

function validate(): boolean {
  let valid = true
  errors.content = ''

  if (!form.content) {
    errors.content = '请输入评论内容'
    valid = false
  } else if (form.content.length < 2) {
    errors.content = '评论至少 2 个字符'
    valid = false
  }

  return valid
}

async function handleSubmit() {
  if (!validate() || !user.value || submitting.value) return

  submitting.value = true
  errors.content = ''

  try {
    // token 注入、401 处理、loading 计数都在 request.ts 里统一完成
    await createComment(props.articleId, form.content)

    Object.assign(form, initialForm)
    toast.success('评论发布成功')
    await loadComments()
  } catch (error) {
    errors.content = error instanceof ApiError ? error.message : '评论提交失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}

// ---- 加载 ----
async function loadComments() {
  comments.value = await getComments(props.articleId)
}

onMounted(() => {
  loadComments()
})

watch(() => props.articleId, async () => {
  await loadComments()
})

// ---- 头像颜色 ----
function avatarColor(name: string): string {
  const colors = [
    '#4a90e2', '#5b9bd5', '#6c5ce7', '#a29bfe',
    '#e17055', '#d63031', '#00b894', '#00cec9',
    '#0984e3', '#6c5ce7', '#fdcb6e', '#e84393',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}
</script>

<style scoped>
.comment-section {
  width: min(880px, calc(100% - 48px));
  margin: 0 auto;
  padding-bottom: 76px;
  color: var(--ink);
}

.section-title {
  margin: 0 0 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 2.6rem;
  font-weight: 500;
  letter-spacing: -0.04em;
}

.current-user-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}

.current-user-name {
  color: var(--ink-soft);
  font-size: 0.84rem;
  font-weight: 650;
}

.login-prompt,
.comment-form,
.empty-state,
.comment-item {
  border: 1px solid rgba(255, 255, 255, 0.82);
  background: rgba(255, 255, 255, 0.52);
  box-shadow:
    0 18px 50px rgba(30, 42, 68, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(18px) saturate(130%);
  -webkit-backdrop-filter: blur(18px) saturate(130%);
}

.login-prompt {
  padding: 42px 28px;
  border-radius: 24px;
  text-align: center;
}

.login-prompt-icon {
  display: grid;
  width: 52px;
  height: 52px;
  margin: 0 auto 15px;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.5);
  font-size: 1.25rem;
}

.login-prompt-text {
  margin: 0 0 20px;
  color: var(--muted);
  font-size: 0.9rem;
}

.login-prompt-btn,
.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 22px;
  border: 0;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 650;
  cursor: pointer;
  box-shadow: 0 12px 28px rgba(16, 24, 40, 0.16);
  transition:
    transform 0.4s var(--ease-out),
    box-shadow 0.4s ease,
    background 0.3s ease;
}

.login-prompt-btn:hover,
.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  background: #1d2939;
  box-shadow: 0 16px 34px rgba(16, 24, 40, 0.22);
}

.comment-form {
  padding: 27px;
  border-radius: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-textarea {
  min-height: 112px;
  padding: 14px 16px;
  border: 1px solid rgba(16, 24, 40, 0.1);
  border-radius: 16px;
  outline: none;
  background: rgba(255, 255, 255, 0.54);
  color: var(--ink-soft);
  font-family: inherit;
  font-size: 0.9rem;
  line-height: 1.7;
  resize: none;
  transition:
    border-color 0.3s ease,
    background 0.3s ease,
    box-shadow 0.3s ease;
}

.form-textarea:focus {
  border-color: rgba(53, 87, 245, 0.38);
  background: rgba(255, 255, 255, 0.76);
  box-shadow: 0 0 0 4px rgba(53, 87, 245, 0.08);
}

.form-textarea::placeholder {
  color: var(--muted-light);
}

.textarea-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 5px;
}

.char-count {
  margin-left: auto;
  color: var(--muted-light);
  font-size: 0.7rem;
}

.form-error {
  margin: 4px 0 0;
  color: #d92d20;
  font-size: 0.76rem;
}

.submit-btn {
  margin-top: 19px;
}

.submit-btn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}

.comment-divider {
  height: 0;
  margin: 30px 0;
}

.empty-state {
  padding: 44px 30px;
  border-radius: 24px;
  color: var(--muted);
  text-align: center;
}

.empty-icon {
  margin-bottom: 10px;
  font-size: 1.4rem;
  opacity: 0.7;
}

.empty-state p {
  margin: 0;
  font-size: 0.88rem;
}

.comment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.comment-item {
  display: flex;
  gap: 15px;
  padding: 20px;
  border-radius: 20px;
  transition:
    transform 0.45s var(--ease-out),
    box-shadow 0.45s ease,
    background 0.35s ease;
}

.comment-item:hover {
  background: rgba(255, 255, 255, 0.68);
  box-shadow: 0 24px 58px rgba(30, 42, 68, 0.1);
  transform: translateY(-3px);
}

.comment-avatar {
  display: flex;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(255, 255, 255, 0.72);
  border-radius: 14px;
  color: #fff;
  font-size: 0.95rem;
  font-weight: 700;
  box-shadow: 0 10px 22px rgba(30, 42, 68, 0.12);
  user-select: none;
}

.comment-body {
  min-width: 0;
  flex: 1;
}

.comment-header {
  display: flex;
  align-items: baseline;
  gap: 11px;
  margin-bottom: 7px;
}

.comment-nickname {
  color: var(--ink);
  font-size: 0.9rem;
  font-weight: 650;
}

.comment-date {
  color: var(--muted-light);
  font-size: 0.68rem;
}

.comment-content {
  margin: 0;
  color: var(--muted);
  font-size: 0.89rem;
  line-height: 1.72;
  overflow-wrap: anywhere;
}

@media (max-width: 768px) {
  .comment-section {
    width: calc(100% - 28px);
    padding-bottom: 54px;
  }

  .section-title {
    margin-bottom: 20px;
    font-size: 2.2rem;
  }

  .comment-form {
    padding: 20px;
    border-radius: 20px;
  }

  .comment-item {
    gap: 12px;
    padding: 16px;
    border-radius: 17px;
  }

  .comment-avatar {
    width: 36px;
    height: 36px;
    border-radius: 12px;
    font-size: 0.84rem;
  }

  .comment-header {
    gap: 8px;
  }

  .comment-content {
    font-size: 0.84rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .comment-item,
  .login-prompt-btn,
  .submit-btn,
  .form-textarea {
    transition: none;
  }
}
</style>
