import type { FormInput, SQLResult, DatabaseType, WhereCondition } from '../types'

const ALL_DATABASES: DatabaseType[] = ['mysql', 'postgresql', 'sqlserver', 'oracle']

/** 构建单个 WHERE 条件表达式 */
const buildConditionExpression = (condition: WhereCondition): string => {
  const { field, operator, value } = condition

  if (operator === 'IS NULL' || operator === 'IS NOT NULL') {
    return `${field} ${operator}`
  }

  if (operator === 'IN') {
    // 支持逗号分隔的多值，每个值加引号
    const values = value
      .split(',')
      .map((v) => `'${v.trim()}'`)
      .join(', ')
    return `${field} IN (${values})`
  }

  if (operator === 'LIKE') {
    return `${field} LIKE '%${value}%'`
  }

  return `${field} ${operator} '${value}'`
}

/** 生成 SELECT 语句 */
const generateSelect = (input: FormInput): string => {
  const { tableName, fields, conditions, orderBy, orderDirection, limit } = input

  // SELECT 字段
  const fieldList = fields.length === 0 || (fields.length === 1 && fields[0] === '*')
    ? '*'
    : fields.join(', ')

  let sql = `SELECT ${fieldList} FROM ${tableName}`

  // WHERE 子句
  const validConditions = conditions.filter((c) => c.field.trim() !== '')
  if (validConditions.length > 0) {
    const whereClause = validConditions
      .map(buildConditionExpression)
      .join(' AND ')
    sql += ` WHERE ${whereClause}`
  }

  // ORDER BY
  if (orderBy?.trim()) {
    sql += ` ORDER BY ${orderBy} ${orderDirection ?? 'ASC'}`
  }

  // LIMIT
  if (limit !== undefined && limit > 0) {
    sql += ` LIMIT ${limit}`
  }

  return sql
}

/** 生成 SQL 并返回结果对象 */
export const generateSQL = (input: FormInput): SQLResult => {
  const sql = generateSelect(input)

  return {
    sql,
    // sql-formatter 待安装，暂时直接使用原始 SQL
    formattedSQL: sql,
    supportedDatabases: [...ALL_DATABASES],
    operationType: input.operationType,
    isValid: true,
  }
}
