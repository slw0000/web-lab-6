<script setup lang="ts">
import { ref } from 'vue'
import type { CsvImportResult } from '~/types/realtime'

defineProps<{
  importing?: boolean
  result?: CsvImportResult | null
}>()

const emit = defineEmits<{
  (e: 'import', file: File): void
}>()

const selectedFile = ref<File | null>(null)
const fileError = ref<string | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null

  selectedFile.value = null
  fileError.value = null

  if (!file) return

  if (!file.name.toLowerCase().endsWith('.csv')) {
    fileError.value = 'Выберите файл с расширением .csv'
    input.value = ''
    return
  }

  selectedFile.value = file
}

function onSubmit() {
  if (!selectedFile.value) return
  emit('import', selectedFile.value)
}
</script>

<template>
  <section class="csv-import" aria-label="Импорт студентов из CSV">
    <div class="csv-import__controls">
      <input
        ref="inputRef"
        class="csv-import__input"
        type="file"
        accept=".csv,text/csv"
        :disabled="importing"
        aria-label="CSV-файл со студентами"
        @change="onFileChange"
      />
      <button
        type="button"
        class="csv-import__button"
        :disabled="!selectedFile || importing"
        :aria-busy="importing ? 'true' : 'false'"
        @click="onSubmit"
      >
        {{ importing ? 'Импорт…' : 'Импортировать' }}
      </button>
    </div>

    <p v-if="fileError" class="csv-import__error" role="alert">{{ fileError }}</p>

    <div v-if="result" class="csv-import__result" role="status">
      <p>
        Добавлено студентов: <strong>{{ result.added }}</strong>.
        Пропущено строк: <strong>{{ result.skipped }}</strong>.
      </p>

      <ul v-if="result.errors.length" class="csv-import__errors">
        <li v-for="item in result.errors" :key="`${item.row}-${item.message}`">
          Строка {{ item.row }}: {{ item.message }}
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.csv-import {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.csv-import__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.csv-import__input {
  flex: 1 1 14rem;
  min-width: 0;
}

.csv-import__button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: var(--radius, 8px);
  background: var(--primary-color, #1d4ed8);
  color: var(--primary-text, #fff);
  cursor: pointer;
}

.csv-import__button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.csv-import__error {
  margin: 0;
  color: var(--danger-color, #b42318);
}

.csv-import__result {
  padding: 0.75rem 1rem;
  border: 1px solid var(--border-color, #d0d5dd);
  border-radius: var(--radius, 8px);
}

.csv-import__result p {
  margin: 0 0 0.5rem;
}

.csv-import__errors {
  margin: 0;
  padding-left: 1.25rem;
  color: var(--danger-color, #b42318);
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .csv-import__button {
    width: 100%;
  }
}
</style>
