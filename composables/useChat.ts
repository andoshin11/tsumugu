import type { Message } from '~/types'

export function useChat(sessionId: string, onUpdate?: () => void) {
  const messages = ref<Message[]>([])
  const loading = ref(false)
  const streaming = ref(false)
  const error = ref<string | null>(null)

  function notify() {
    onUpdate?.()
  }

  async function fetchMessages() {
    loading.value = true
    error.value = null
    try {
      messages.value = await $fetch<Message[]>(`/api/sessions/${sessionId}/messages`)
      notify()
    } catch (e: any) {
      error.value = e.data?.statusMessage || 'メッセージの取得に失敗しました'
    } finally {
      loading.value = false
    }
  }

  async function sendMessage(content: string) {
    if (!content.trim() || streaming.value) return

    error.value = null
    streaming.value = true

    // Add user message optimistically
    const userMessage: Message = {
      id: crypto.randomUUID(),
      session_id: sessionId,
      role: 'user',
      content: content.trim(),
      created_at: new Date().toISOString(),
    }
    messages.value.push(userMessage)
    notify()

    // Add placeholder for assistant response
    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      session_id: sessionId,
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    }
    messages.value.push(assistantMessage)
    notify()

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, message: content.trim() }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) throw new Error('No response body')

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6)
          if (data === '[DONE]') break

          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              assistantMessage.content += parsed.content
              notify()
            }
          } catch {
            // Skip invalid JSON
          }
        }
      }
    } catch (e: any) {
      error.value = '応答の取得に失敗しました。もう一度お試しください。'
      // Remove the empty assistant message on error
      if (!assistantMessage.content) {
        messages.value = messages.value.filter(m => m.id !== assistantMessage.id)
      }
    } finally {
      streaming.value = false
    }

    return assistantMessage.content
  }

  return {
    messages,
    loading,
    streaming,
    error,
    fetchMessages,
    sendMessage,
  }
}
