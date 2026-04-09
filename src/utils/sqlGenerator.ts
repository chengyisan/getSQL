import type { FormInput, SQLResult, WhereCondition } from '../types'
import { validateSQL } from './sqlValidator'
import { checkDatabaseCompat } from './databaseCompat'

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

/** 构建 WHERE 子句（多处复用） */
const buildWhereClause = (conditions: WhereCondition[]): string => {
  const validConditions = conditions.filter((c) => c.field.trim() !== '')
  if (validConditions.length === 0) return ''

  const clause = validConditions
    .map(buildConditionExpression)
    .join(' AND ')
  return ` WHERE ${clause}`
}

/** 生成 SELECT 语句 */
const generateSelect = (input: FormInput): string => {
  const { tableName, fields, orderBy, orderDirection, limit } = input

  const fieldList = fields.length === 0 || (fields.length === 1 && fields[0] === '*')
    ? '*'
    : fields.join(', ')

  let sql = `SELECT ${fieldList} FROM ${tableName}`
  sql += buildWhereClause(input.conditions)

  if (orderBy?.trim()) {
    sql += ` ORDER BY ${orderBy} ${orderDirection ?? 'ASC'}`
  }

  if (limit !== undefined && limit > 0) {
    sql += ` LIMIT ${limit}`
  }

  return sql
}

/** 生成 INSERT 语句 */
const generateInsert = (input: FormInput): string => {
  const { tableName, values } = input

  const entries = Object.entries(values).filter(([key]) => key.trim() !== '')
  if (entries.length === 0) return `INSERT INTO ${tableName} () VALUES ()`

  const columns = entries.map(([key]) => key).join(', ')
  const vals = entries.map(([, val]) => `'${val}'`).join(', ')

  return `INSERT INTO ${tableName} (${columns}) VALUES (${vals})`
}

/** 生成 UPDATE 语句 */
const generateUpdate = (input: FormInput): string => {
  const { tableName, values } = input

  const entries = Object.entries(values).filter(([key]) => key.trim() !== '')
  if (entries.length === 0) return `UPDATE ${tableName} SET `

  const setClause = entries
    .map(([key, val]) => `${key} = '${val}'`)
    .join(', ')

  let sql = `UPDATE ${tableName} SET ${setClause}`
  sql += buildWhereClause(input.conditions)

  return sql
}

/** 生成 DELETE 语句 */
const generateDelete = (input: FormInput): string => {
  const { tableName } = input

  let sql = `DELETE FROM ${tableName}`
  sql += buildWhereClause(input.conditions)

  return sql
}

/** 根据操作类型选择生成函数 */
const generatorMap: Record<FormInput['operationType'], (input: FormInput) => string> = {
  SELECT: generateSelect,
  INSERT: generateInsert,
  UPDATE: generateUpdate,
  DELETE: generateDelete,
}

/** 生成 SQL 并返回结果对象 */
export const generateSQL = (input: FormInput): SQLResult => {
  const generate = generatorMap[input.operationType]
  const sql = generate(input)

  const { isValid, error } = validateSQL(sql)
  const supportedDatabases = checkDatabaseCompat(sql, input.operationType)

  return {
    sql,
    formattedSQL: sql,
    supportedDatabases,
    operationType: input.operationType,
    isValid,
    validationError: error,
  }
}
