<template>
  <div class="session-card">
    <NuxtLink :to="`/session/${session.id}`" class="session-link">
      <div class="session-topic">{{ session.topic }}</div>
      <div class="session-date">{{ formatDate(session.created_at) }}</div>
    </NuxtLink>
    <button class="session-delete" @click.stop="$emit('delete', session.id)" title="削除">
      <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Session } from '~/types'

defineProps<{ session: Session }>()
defineEmits<{ delete: [id: string] }>()

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.session-card {
  background: var(--c-surface);
  border-radius: var(--radius-sm);
  border: 1px solid var(--c-border);
  display: flex;
  align-items: center;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.session-card:hover {
  border-color: var(--c-text-muted);
  box-shadow: var(--shadow-sm);
}

.session-link {
  flex: 1;
  padding: 14px 16px;
  text-decoration: none;
  color: inherit;
}

.session-topic {
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}

.session-date {
  font-size: 12px;
  color: var(--c-text-muted);
  margin-top: 2px;
}

.session-delete {
  background: none;
  border: none;
  color: var(--c-text-muted);
  cursor: pointer;
  padding: 14px;
  line-height: 1;
  border-radius: var(--radius-sm);
  transition: color 0.2s;
}

.session-delete:hover {
  color: var(--c-danger);
}
</style>
