import { Parser } from 'node-sql-parser'

export interface ValidationResult {
  isValid: boolean
  error?: string
}

const parser = new Parser()

/** 验证 SQL 语法是否正确（使用 MySQL 方言） */
export const validateSQL = (sql: string): ValidationResult => {
  try {
    parser.astify(sql, { database: 'MySQL' })
    return { isValid: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知语法错误'
    return { isValid: false, error: message }
  }
}
