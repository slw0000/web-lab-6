<script setup lang="ts">
// Временная страница для проверки компонентов на тестовых данных.
// Перед сдачей удалить.
import { ref } from 'vue'
import ActionLogTable from '~/components/realtime/ActionLogTable.vue'
import CsvImportForm from '~/components/realtime/CsvImportForm.vue'
import CsvExportButton from '~/components/realtime/CsvExportButton.vue'
import type { ActionLogEntry, CsvImportResult } from '~/types/realtime'

const entries = ref<ActionLogEntry[]>([
  { id: 1, action: 'CREATE', studentId: 101, author: 'admin', timestamp: '2026-12-02T09:15:00Z' },
  { id: 2, action: 'UPDATE', studentId: 101, author: 'teacher1', timestamp: '2026-12-02T09:40:12Z' },
  { id: 3, action: 'DELETE', studentId: 87, author: 'admin', timestamp: '2026-12-02T10:05:45Z' },
])
const logLoading = ref(false)
const logError = ref<string | null>(null)

const importing = ref(false)
const importResult = ref<CsvImportResult | null>(null)

const exporting = ref(false)

function onImport(file: File) {
  importing.value = true
  importResult.value = null
  console.log('Импорт файла:', file.name)
  setTimeout(() => {
    importResult.value = {
      added: 4,
      skipped: 1,
      errors: [{ row: 3, message: 'не заполнено поле «email»' }],
    }
    importing.value = false
  }, 1500)
}

function onExport() {
  exporting.value = true
  setTimeout(() => (exporting.value = false), 1500)
}
</script>

<template>
  <main class="demo">
    <h1>Проверка компонентов</h1>

    <fieldset>
      <legend>Состояние журнала</legend>
      <label><input v-model="logLoading" type="checkbox" /> загрузка</label>
      <label>
        <input
          type="checkbox"
          :checked="!!logError"
          @change="logError = ($event.target as HTMLInputElement).checked ? 'сервер недоступен' : null"
        />
        ошибка
      </label>
      <button type="button" @click="entries = []">Очистить список</button>
    </fieldset>

    <ActionLogTable :entries="entries" :loading="logLoading" :error="logError" />
    <CsvImportForm :importing="importing" :result="importResult" @import="onImport" />
    <CsvExportButton :preparing="exporting" @export="onExport" />
  </main>
</template>

<style scoped>
.demo {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  max-width: 900px;
  margin: 0 auto;
  padding: 1rem;
}
</style>
