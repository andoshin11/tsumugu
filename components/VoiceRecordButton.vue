<template>
  <div v-if="isSupported" class="voice-button-wrapper">
    <button
      class="voice-button"
      :class="{ listening: isListening }"
      :disabled="disabled"
      @mousedown.prevent="$emit('start')"
      @mouseup="$emit('stop')"
      @mouseleave="isListening && $emit('stop')"
      @touchstart.prevent="$emit('start')"
      @touchend.prevent="$emit('stop')"
      :title="isListening ? '離すと確定 (Space)' : '押して話す (Space長押し)'"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
      </svg>
    </button>
    <div v-if="isListening" class="listening-indicator">
      <span class="pulse"></span>
      聞き取り中...
    </div>
    <div v-if="!isListening && !disabled" class="hint">Space</div>
    <div v-if="error" class="voice-error">{{ error }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  disabled?: boolean
  isSupported: boolean
  isListening: boolean
  error: string | null
}>()

defineEmits<{
  start: []
  stop: []
}>()
</script>

<style scoped>
.voice-button-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.voice-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--c-border);
  background: var(--c-bg);
  color: var(--c-text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.voice-button:hover:not(:disabled) {
  border-color: var(--c-text-muted);
  color: var(--c-text);
}

.voice-button.listening {
  border-color: var(--c-danger);
  color: var(--c-danger);
  background: var(--c-danger-light);
}

.voice-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.listening-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--c-danger);
  white-space: nowrap;
}

.hint {
  font-size: 11px;
  color: var(--c-text-muted);
  white-space: nowrap;
  background: var(--c-bg);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--c-border);
}

.pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--c-danger);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.4); }
}

.voice-error {
  font-size: 12px;
  color: var(--c-danger);
}
</style>
