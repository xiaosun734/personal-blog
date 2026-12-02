import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

async function git(...args) {
  const { stdout } = await execFileAsync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8'
  })
  return stdout.trim()
}

async function deploy() {
  const branch = await git('branch', '--show-current')
  if (branch !== 'main') {
    throw new Error(`只能从 main 分支发布，当前分支是 ${branch || '(detached HEAD)'}`)
  }

  const message = process.argv.slice(2).join(' ').trim() || `deploy: ${new Date().toISOString()}`
  console.log(`准备发布到 Vercel，提交说明：${message}`)

  await git('add', '-A')
  const stagedFiles = await git('diff', '--cached', '--name-only')

  if (stagedFiles) {
    await git('commit', '-m', message)
    console.log('已创建提交')
  } else {
    console.log('没有需要提交的文件')
  }

  await git('push', 'origin', 'main')
  console.log('main 已推送，Vercel 将自动构建并发布前后端')
}

deploy().catch(error => {
  console.error('发布失败：', error.message)
  process.exitCode = 1
})
