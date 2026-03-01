<template>
  <div class="session-page">
    <div class="session-header">
      <NuxtLink to="/" class="back-link">&larr; 戻る</NuxtLink>
      <h1 class="session-topic">{{ session?.topic }}</h1>
      <div class="header-actions">
        <button
          class="generate-button"
          :disabled="streaming || generatingArticle || messages.length < 2"
          @click="handleGenerateArticle"
        >
          {{ generatingArticle ? '生成中...' : '記事を生成' }}
        </button>
      </div>
    </div>

    <div v-if="chatLoading" class="loading-state">読み込み中...</div>
    <div v-else-if="chatError" class="error-state">{{ chatError }}</div>

    <template v-else>
      <ChatMessageList
        ref="messageListRef"
        :messages="messages"
        :speaking-message-id="speakingMessageId"
      />

      <div class="input-area-spacer" />
      <div class="input-area">
        <VoiceRecordButton
          :disabled="streaming"
          :is-supported="voiceSupported"
          :is-listening="voiceListening"
          :error="voiceError"
          @start="startVoice"
          @stop="stopVoiceAndApply"
        />
        <ChatInput
          ref="chatInputRef"
          :disabled="streaming"
          @send="handleSend"
        />
      </div>
    </template>

    <ArticlePreview
      v-if="articleContent"
      :content="articleContent"
      :topic="session?.topic || ''"
      @close="articleContent = ''"
    />
  </div>
</template>

<script setup lang="ts">
import type { Session } from '~/types'

const route = useRoute()
const sessionId = route.params.id as string

const session = ref<Session | null>(null)
const articleContent = ref('')
const generatingArticle = ref(false)
const speakingMessageId = ref<string>('')
const chatInputRef = ref<InstanceType<typeof import('~/components/ChatInput.vue').default> | null>(null)
const messageListRef = ref<InstanceType<typeof import('~/components/ChatMessageList.vue').default> | null>(null)

let currentAudio: HTMLAudioElement | null = null

function scrollToBottom() {
  nextTick(() => {
    messageListRef.value?.scrollToBottom()
  })
}

const { messages, loading: chatLoading, streaming, error: chatError, fetchMessages, sendMessage } = useChat(sessionId, scrollToBottom)
const {
  isSupported: voiceSupported,
  isListening: voiceListening,
  transcript: voiceTranscript,
  error: voiceError,
  startListening,
  stopListening,
} = useVoice()

// --- Space key push-to-talk ---
function isInputFocused() {
  const el = document.activeElement
  if (!el) return false
  const tag = el.tagName.toLowerCase()
  return tag === 'textarea' || tag === 'input' || (el as HTMLElement).isContentEditable
}

function onKeyDown(e: KeyboardEvent) {
  if (e.code !== 'Space') return
  if (e.repeat) return
  if (isInputFocused()) return
  if (streaming.value || !voiceSupported.value) return

  e.preventDefault()
  startVoice()
}

function onKeyUp(e: KeyboardEvent) {
  if (e.code !== 'Space') return
  if (!voiceListening.value) return

  e.preventDefault()
  stopVoiceAndApply()
}

onMounted(async () => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)

  try {
    session.value = await $fetch<Session>(`/api/sessions/${sessionId}`)
  } catch {
    await navigateTo('/')
    return
  }
  await fetchMessages()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  stopSpeaking()
})

// --- Voice control ---
function startVoice() {
  if (streaming.value || voiceListening.value) return
  startListening()
}

function stopVoiceAndApply() {
  if (!voiceListening.value) return
  stopListening()
  nextTick(() => {
    if (voiceTranscript.value.trim() && chatInputRef.value) {
      chatInputRef.value.setText(voiceTranscript.value.trim())
      chatInputRef.value.focus()
    }
  })
}

// --- Chat ---
async function handleSend(content: string) {
  const response = await sendMessage(content)
  if (response) {
    const lastAssistantMsg = [...messages.value].reverse().find(m => m.role === 'assistant')
    if (lastAssistantMsg) {
      await speakText(response, lastAssistantMsg.id)
    }
  }
}

// --- TTS ---
function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
  speakingMessageId.value = ''
}

async function speakText(text: string, messageId: string) {
  stopSpeaking()

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })

    if (!response.ok) return

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const audio = new Audio(url)
    currentAudio = audio
    speakingMessageId.value = messageId

    audio.onended = () => {
      speakingMessageId.value = ''
      currentAudio = null
      URL.revokeObjectURL(url)
    }

    audio.onerror = () => {
      speakingMessageId.value = ''
      currentAudio = null
      URL.revokeObjectURL(url)
    }

    await audio.play()
  } catch {
    speakingMessageId.value = ''
  }
}

// --- Article ---
async function handleGenerateArticle() {
  generatingArticle.value = true
  try {
    const response = await $fetch<{ content: string }>('/api/article', {
      method: 'POST',
      body: { session_id: sessionId },
    })
    articleContent.value = response.content
  } catch (e: any) {
    chatError.value = '記事の生成に失敗しました。もう一度お試しください。'
  } finally {
    generatingArticle.value = false
  }
}
</script>

<style scoped>
.session-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 49px);
}

.session-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: var(--c-surface);
  border-bottom: 1px solid var(--c-border);
}

.back-link {
  color: var(--c-text-muted);
  text-decoration: none;
  font-size: 13px;
  white-space: nowrap;
  transition: color 0.2s;
}

.back-link:hover {
  color: var(--c-text);
}

.session-topic {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.generate-button {
  padding: 7px 14px;
  background: var(--c-accent);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s;
}

.generate-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.generate-button:not(:disabled):hover {
  background: #047857;
}

.input-area-spacer {
  height: 68px;
  flex-shrink: 0;
}

.input-area {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 16px;
  background: var(--c-surface);
  border-top: 1px solid var(--c-border);
  z-index: 10;
}

.loading-state,
.error-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-text-muted);
  font-size: 14px;
}

.error-state {
  color: var(--c-danger);
}
</style>
