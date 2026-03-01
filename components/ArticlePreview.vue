<template>
  <div class="article-overlay" @click.self="$emit('close')">
    <div class="article-modal">
      <div class="modal-header">
        <h2>生成された記事</h2>
        <button class="close-button" @click="$emit('close')">
          <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
          </svg>
        </button>
      </div>
      <div class="modal-actions">
        <button class="action-button" :class="{ copied }" @click="copyToClipboard">
          {{ copied ? 'コピーしました' : 'Markdownをコピー' }}
        </button>
        <button class="action-button" @click="downloadMarkdown">
          .md をダウンロード
        </button>
      </div>
      <div class="article-content" v-html="renderedHtml"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { marked } from 'marked'

const props = defineProps<{ content: string; topic: string }>()
defineEmits<{ close: [] }>()

const copied = ref(false)

const renderedHtml = computed(() => {
  return marked(props.content)
})

async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(props.content)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = props.content
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  }
}

function downloadMarkdown() {
  const slug = props.topic.replace(/\s+/g, '-').replace(/[^\w\u3000-\u9FFF-]/g, '').slice(0, 50)
  const filename = `${slug || 'article'}.md`
  const blob = new Blob([props.content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.article-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.article-modal {
  background: var(--c-surface);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 760px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--c-border);
}

.modal-header h2 {
  font-size: 16px;
  font-weight: 700;
  color: var(--c-text);
}

.close-button {
  background: none;
  border: none;
  color: var(--c-text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  transition: color 0.2s;
}

.close-button:hover {
  color: var(--c-text);
}

.modal-actions {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--c-border-light);
}

.action-button {
  padding: 7px 14px;
  background: var(--c-bg);
  border: 1px solid var(--c-border);
  border-radius: 6px;
  font-size: 13px;
  font-family: inherit;
  color: var(--c-text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.action-button:hover {
  border-color: var(--c-text-muted);
  color: var(--c-text);
}

.action-button.copied {
  background: var(--c-accent-light);
  border-color: var(--c-accent);
  color: var(--c-accent);
}

.article-content {
  flex: 1;
  overflow-y: auto;
  padding: 28px 24px;
  line-height: 1.8;
  font-size: 15px;
  color: var(--c-text);
}

.article-content :deep(h1) {
  font-size: 24px;
  font-weight: 800;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
  color: var(--c-text);
}

.article-content :deep(h2) {
  font-size: 19px;
  font-weight: 700;
  margin-top: 32px;
  margin-bottom: 12px;
  color: var(--c-text);
}

.article-content :deep(h3) {
  font-size: 16px;
  font-weight: 600;
  margin-top: 24px;
  margin-bottom: 8px;
}

.article-content :deep(p) {
  margin-bottom: 16px;
}

.article-content :deep(ul),
.article-content :deep(ol) {
  margin-bottom: 16px;
  padding-left: 24px;
}

.article-content :deep(li) {
  margin-bottom: 4px;
}

.article-content :deep(code) {
  background: var(--c-ai-bubble);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.article-content :deep(pre) {
  background: var(--c-ai-bubble);
  padding: 16px;
  border-radius: var(--radius-sm);
  overflow-x: auto;
  margin-bottom: 16px;
}

.article-content :deep(pre code) {
  background: none;
  padding: 0;
}

.article-content :deep(blockquote) {
  border-left: 3px solid var(--c-border);
  padding-left: 16px;
  margin-bottom: 16px;
  color: var(--c-text-secondary);
}
</style>
