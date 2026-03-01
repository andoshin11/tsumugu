<template>
  <form class="chat-input" @submit.prevent="handleSubmit">
    <textarea
      ref="inputRef"
      v-model="text"
      class="input-field"
      placeholder="メッセージを入力..."
      :disabled="disabled"
      rows="1"
      @keydown.enter.exact.prevent="handleSubmit"
      @input="autoResize"
    />
    <button type="submit" class="send-button" :disabled="!text.trim() || disabled">
      <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
        <path d="M3.105 2.29a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25H10.5a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086L2.28 16.76a.75.75 0 00.826.95l14.095-3.968a.75.75 0 000-1.484L3.105 2.289z"/>
      </svg>
    </button>
  </form>
</template>

<script setup lang="ts">
const props = defineProps<{ disabled?: boolean }>()
const emit = defineEmits<{ send: [message: string] }>()

const text = ref('')
const inputRef = ref<HTMLTextAreaElement>()

function handleSubmit() {
  if (!text.value.trim() || props.disabled) return
  emit('send', text.value.trim())
  text.value = ''
  nextTick(() => autoResize())
}

function autoResize() {
  const el = inputRef.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 120) + 'px'
}

function setText(value: string) {
  text.value = value
  nextTick(() => autoResize())
}

function focus() {
  inputRef.value?.focus()
}

defineExpose({ setText, focus })
</script>

<style scoped>
.chat-input {
  display: flex;
  gap: 8px;
  flex: 1;
  min-width: 0;
  align-items: flex-end;
}

.input-field {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  font-family: inherit;
  background: var(--c-bg);
  color: var(--c-text);
  resize: none;
  outline: none;
  line-height: 1.5;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.input-field:focus {
  border-color: var(--c-text-muted);
  box-shadow: 0 0 0 3px rgba(120, 113, 108, 0.1);
}

.send-button {
  width: 40px;
  height: 40px;
  background: var(--c-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: background 0.2s;
}

.send-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.send-button:not(:disabled):hover {
  background: var(--c-primary-hover);
}
</style>
