<script setup lang="ts">
import type { ActionLogEntry, LogAction } from '~/types/realtime'

defineProps<{
  entries: ActionLogEntry[]
  loading?: boolean
  error?: string | null
}>()

const ACTION_LABELS: Record<LogAction, string> = {
  CREATE: 'Создание',
  UPDATE: 'Изменение',
  DELETE: 'Удаление',
}

const formatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'medium',
})

function formatTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : formatter.format(date)
}
</script>

<template>
  <section class="action-log" aria-label="Журнал действий">
    <p v-if="loading" class="action-log__state" role="status">Загрузка журнала…</p>

    <p v-else-if="error" class="action-log__state action-log__state--error" role="alert">
      Не удалось загрузить журнал: {{ error }}
    </p>

    <p v-else-if="entries.length === 0" class="action-log__state">
      В журнале пока нет записей. Они появятся после создания, изменения или удаления студента.
    </p>

    <div v-else class="action-log__scroll">
      <table class="action-log__table">
        <thead>
          <tr>
            <th scope="col">Действие</th>
            <th scope="col">ID студента</th>
            <th scope="col">Автор</th>
            <th scope="col">Время</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="entry.id">
            <td data-label="Действие">
              <span class="badge" :class="`badge--${entry.action.toLowerCase()}`">
                {{ ACTION_LABELS[entry.action] }}
              </span>
            </td>
            <td data-label="ID студента">{{ entry.studentId }}</td>
            <td data-label="Автор">{{ entry.author }}</td>
            <td data-label="Время">
              <time :datetime="entry.timestamp">{{ formatTime(entry.timestamp) }}</time>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.action-log {
  width: 100%;
}

.action-log__state {
  margin: 0;
  padding: 1rem;
  border: 1px solid var(--border-color, #d0d5dd);
  border-radius: var(--radius, 8px);
  color: var(--text-muted, #475467);
}

.action-log__state--error {
  color: var(--danger-color, #b42318);
  border-color: var(--danger-color, #b42318);
}

.action-log__scroll {
  overflow-x: auto;
}

.action-log__table {
  width: 100%;
  border-collapse: collapse;
}

.action-log__table th,
.action-log__table td {
  padding: 0.6rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color, #d0d5dd);
}

.badge {
  display: inline-block;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  font-size: 0.85rem;
  border: 1px solid currentColor;
}
.badge--create { color: var(--success-color, #067647); }
.badge--update { color: var(--warning-color, #b54708); }
.badge--delete { color: var(--danger-color, #b42318); }

/* Узкий экран: каждая строка превращается в карточку */
@media (max-width: 600px) {
  .action-log__table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  .action-log__table,
  .action-log__table tbody,
  .action-log__table tr,
  .action-log__table td {
    display: block;
    width: 100%;
  }

  .action-log__table tr {
    margin-bottom: 0.75rem;
    border: 1px solid var(--border-color, #d0d5dd);
    border-radius: var(--radius, 8px);
  }

  .action-log__table td {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    border-bottom: none;
  }

  .action-log__table td::before {
    content: attr(data-label);
    color: var(--text-muted, #475467);
  }
}
</style>
