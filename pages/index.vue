<template>
  <div class="index-page">
    <div class="container">
      <section class="hero-section">
        <h1 class="hero-title">話すだけで、ブログ記事に。</h1>
        <p class="hero-description">AIインタビュワーがあなたの話を引き出し、自然なブログ記事を生成します。</p>
        <form class="create-form" @submit.prevent="handleCreate">
          <input
            v-model="topic"
            type="text"
            placeholder="トピックを入力（例：パリ旅行、Vue.js 3のComposition API）"
            class="topic-input"
            :disabled="loading"
          />
          <button type="submit" class="create-button" :disabled="!topic.trim() || loading">
            {{ loading ? '作成中...' : 'インタビューを始める' }}
          </button>
        </form>
        <p v-if="error" class="error-message">{{ error }}</p>
      </section>

      <section v-if="sessions.length > 0 || sessionsLoading" class="sessions-section">
        <h2 class="section-title">過去のセッション</h2>
        <div v-if="sessionsLoading" class="loading">読み込み中...</div>
        <SessionList
          v-else
          :sessions="sessions"
          @delete="handleDelete"
        />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const { sessions, loading: sessionsLoading, error, fetchSessions, createSession, deleteSession } = useSession()

const topic = ref('')
const loading = ref(false)

onMounted(() => {
  fetchSessions()
})

async function handleCreate() {
  if (!topic.value.trim()) return
  loading.value = true
  const session = await createSession(topic.value.trim())
  loading.value = false
  if (session) {
    await router.push(`/session/${session.id}`)
  }
}

async function handleDelete(id: string) {
  if (!confirm('このセッションを削除しますか？')) return
  await deleteSession(id)
}
</script>

<style scoped>
.index-page {
  padding: 48px 16px;
}

.container {
  max-width: 600px;
  margin: 0 auto;
}

.hero-section {
  margin-bottom: 48px;
}

.hero-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--c-text);
  margin-bottom: 8px;
}

.hero-description {
  font-size: 15px;
  color: var(--c-text-secondary);
  margin-bottom: 24px;
}

.create-form {
  display: flex;
  gap: 8px;
}

.topic-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  font-size: 15px;
  font-family: inherit;
  background: var(--c-surface);
  color: var(--c-text);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.topic-input:focus {
  border-color: var(--c-text-muted);
  box-shadow: 0 0 0 3px rgba(120, 113, 108, 0.1);
}

.create-button {
  padding: 12px 20px;
  background: var(--c-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.create-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.create-button:not(:disabled):hover {
  background: var(--c-primary-hover);
}

.error-message {
  color: var(--c-danger);
  font-size: 14px;
  margin-top: 10px;
}

.sessions-section {
  margin-top: 8px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--c-text-muted);
  margin-bottom: 12px;
}

.loading {
  text-align: center;
  color: var(--c-text-muted);
  padding: 20px;
  font-size: 14px;
}
</style>
