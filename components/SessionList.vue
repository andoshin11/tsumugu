<template>
  <div class="session-list">
    <div v-if="sessions.length === 0" class="empty-state">
      まだセッションがありません。新しいトピックを入力して始めましょう。
    </div>
    <SessionCard
      v-for="session in sessions"
      :key="session.id"
      :session="session"
      @delete="$emit('delete', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { Session } from '~/types'

defineProps<{ sessions: Session[] }>()
defineEmits<{ delete: [id: string] }>()
</script>

<style scoped>
.session-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.empty-state {
  text-align: center;
  color: var(--c-text-muted);
  padding: 32px 20px;
  font-size: 14px;
}
</style>
