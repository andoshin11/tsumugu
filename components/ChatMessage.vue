<template>
  <div class="chat-message" :class="[message.role, { speaking: isSpeaking }]">
    <div class="message-label">
      {{ message.role === 'assistant' ? 'AI' : 'あなた' }}
      <span v-if="isSpeaking" class="speaking-badge">
        <span class="sound-wave"><span></span><span></span><span></span></span>
        再生中
      </span>
    </div>
    <div class="message-bubble">
      <div class="message-content">{{ message.content }}<span v-if="message.role === 'assistant' && !message.content" class="typing-indicator">...</span></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Message } from '~/types'

defineProps<{
  message: Message
  isSpeaking?: boolean
}>()
</script>

<style scoped>
.chat-message {
  display: flex;
  flex-direction: column;
  max-width: 78%;
  margin-bottom: 16px;
}

.chat-message.user {
  align-self: flex-end;
}

.chat-message.assistant {
  align-self: flex-start;
}

.message-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--c-text-muted);
  margin-bottom: 4px;
  padding: 0 2px;
  display: flex;
  align-items: center;
  gap: 6px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.chat-message.user .message-label {
  justify-content: flex-end;
}

.speaking-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-accent);
  font-size: 10px;
  font-weight: 600;
  text-transform: none;
}

.sound-wave {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 12px;
}

.sound-wave span {
  display: block;
  width: 2px;
  background: var(--c-accent);
  border-radius: 1px;
  animation: wave 0.8s ease-in-out infinite;
}

.sound-wave span:nth-child(1) { height: 4px; animation-delay: 0s; }
.sound-wave span:nth-child(2) { height: 8px; animation-delay: 0.15s; }
.sound-wave span:nth-child(3) { height: 4px; animation-delay: 0.3s; }

@keyframes wave {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(2); }
}

.message-bubble {
  padding: 10px 14px;
  border-radius: var(--radius-md);
  line-height: 1.7;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-word;
}

.chat-message.user .message-bubble {
  background: var(--c-user-bubble);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.chat-message.assistant .message-bubble {
  background: var(--c-ai-bubble);
  color: var(--c-text);
  border-bottom-left-radius: 4px;
  transition: box-shadow 0.3s;
}

.chat-message.assistant.speaking .message-bubble {
  box-shadow: 0 0 0 2px var(--c-accent-light), 0 0 0 3px var(--c-accent);
}

.typing-indicator {
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
