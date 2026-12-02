export type LogAction = 'CREATE' | 'UPDATE' | 'DELETE'

export interface ActionLogEntry {
  id: string | number
  action: LogAction
  studentId: number
  author: string
  /** ISO-строка, например 2026-12-02T10:15:00Z */
  timestamp: string
}

export interface CsvImportError {
  /** Номер строки в файле (с учётом строки заголовка) */
  row: number
  message: string
}

export interface CsvImportResult {
  added: number
  skipped: number
  errors: CsvImportError[]
}
