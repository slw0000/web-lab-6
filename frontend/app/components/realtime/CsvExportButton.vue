<script setup lang="ts">
defineProps<{
  /** true, пока выгрузка готовится */
  preparing?: boolean
}>()

const emit = defineEmits<{
  (e: 'export'): void
}>()
</script>

<template>
  <button
    type="button"
    class="csv-export"
    :disabled="preparing"
    :aria-busy="preparing ? 'true' : 'false'"
    @click="emit('export')"
  >
    {{ preparing ? 'Готовим файл…' : 'Скачать CSV' }}
  </button>
</template>

<style scoped>
.csv-export {
  padding: 0.5rem 1rem;
  border: 1px solid var(--primary-color, #1d4ed8);
  border-radius: var(--radius, 8px);
  background: transparent;
  color: var(--primary-color, #1d4ed8);
  cursor: pointer;
}

.csv-export:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .csv-export {
    width: 100%;
  }
}
</style>
