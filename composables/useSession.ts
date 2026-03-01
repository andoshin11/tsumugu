import type { Session } from '~/types'

export function useSession() {
  const sessions = ref<Session[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchSessions() {
    loading.value = true
    error.value = null
    try {
      sessions.value = await $fetch<Session[]>('/api/sessions')
    } catch (e: any) {
      error.value = e.data?.statusMessage || 'セッション一覧の取得に失敗しました'
    } finally {
      loading.value = false
    }
  }

  async function createSession(topic: string): Promise<Session | null> {
    loading.value = true
    error.value = null
    try {
      const session = await $fetch<Session>('/api/sessions', {
        method: 'POST',
        body: { topic },
      })
      return session
    } catch (e: any) {
      error.value = e.data?.statusMessage || 'セッションの作成に失敗しました'
      return null
    } finally {
      loading.value = false
    }
  }

  async function deleteSession(id: string) {
    error.value = null
    try {
      await $fetch(`/api/sessions/${id}`, { method: 'DELETE' })
      sessions.value = sessions.value.filter(s => s.id !== id)
    } catch (e: any) {
      error.value = e.data?.statusMessage || 'セッションの削除に失敗しました'
    }
  }

  return {
    sessions,
    loading,
    error,
    fetchSessions,
    createSession,
    deleteSession,
  }
}
