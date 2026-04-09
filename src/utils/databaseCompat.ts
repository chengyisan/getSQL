import type { DatabaseType, SQLOperationType } from '../types'

const ALL_DATABASES: DatabaseType[] = ['mysql', 'postgresql', 'sqlserver', 'oracle']

/** 不兼容规则：匹配到则排除对应数据库 */
const INCOMPATIBLE_RULES: Array<{
  pattern: RegExp
  exclude: DatabaseType[]
}> = [
  // LIMIT 语法仅 MySQL 和 PostgreSQL 支持
  { pattern: /\bLIMIT\s+\d+/i, exclude: ['sqlserver', 'oracle'] },
  // OFFSET 独立使用（无 LIMIT）在某些数据库中不支持，但搭配 LIMIT 时 MySQL/PG 都支持
  // 暂不额外限制
]

/** 检测 SQL 语句兼容的数据库列表 */
export const checkDatabaseCompat = (
  sql: string,
  _operationType: SQLOperationType,
): DatabaseType[] => {
  const excluded = new Set<DatabaseType>()

  for (const rule of INCOMPATIBLE_RULES) {
    if (rule.pattern.test(sql)) {
      rule.exclude.forEach((db) => excluded.add(db))
    }
  }

  return ALL_DATABASES.filter((db) => !excluded.has(db))
}
