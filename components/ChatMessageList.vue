<template>
  <div ref="listRef" class="message-list">
    <ChatMessage
      v-for="message in messages"
      :key="message.id"
      :message="message"
      :is-speaking="speakingMessageId === message.id"
    />
  </div>
</template>

<script setup lang="ts">
import type { Message } from '~/types'

defineProps<{
  messages: Message[]
  speakingMessageId?: string
}>()
const listRef = ref<HTMLElement>()

function scrollToBottom() {
  const el = listRef.value
  if (!el) return
  el.scrollTop = el.scrollHeight
}

defineExpose({ scrollToBottom })
</script>

<style scoped>
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  background: var(--c-bg);
}
</style>
