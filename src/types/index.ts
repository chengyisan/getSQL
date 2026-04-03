/** 支持的数据库类型 */
export type DatabaseType = 'mysql' | 'postgresql' | 'sqlserver' | 'oracle'

/** SQL 操作类型 */
export type SQLOperationType = 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE'

/** 输入模式 */
export type InputMode = 'form' | 'natural'

/** WHERE 条件操作符 */
export type ConditionOperator = '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'IS NULL' | 'IS NOT NULL'

/** WHERE 条件 */
export interface WhereCondition {
  field: string
  operator: ConditionOperator
  value: string
}

/** 表单输入数据 */
export interface FormInput {
  operationType: SQLOperationType
  tableName: string
  fields: string[]
  conditions: WhereCondition[]
  /** INSERT/UPDATE 时的值 */
  values: Record<string, string>
  /** SELECT 时的排序字段 */
  orderBy?: string
  orderDirection?: 'ASC' | 'DESC'
  /** SELECT 时的限制数量 */
  limit?: number
}

/** 生成的 SQL 结果 */
export interface SQLResult {
  sql: string
  formattedSQL: string
  supportedDatabases: DatabaseType[]
  operationType: SQLOperationType
  isValid: boolean
  validationError?: string
}

/** 历史记录条目 */
export interface HistoryItem {
  id: string
  sql: string
  formattedSQL: string
  operationType: SQLOperationType
  supportedDatabases: DatabaseType[]
  createdAt: number
  inputCondition?: string
}
