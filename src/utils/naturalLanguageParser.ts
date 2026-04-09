import type { FormInput, SQLOperationType, WhereCondition, ConditionOperator } from '../types'

/** 解析结果 */
export interface ParseResult {
  success: boolean
  input?: FormInput
  error?: string
}

/** 操作类型关键词映射 */
const operationKeywords: Record<SQLOperationType, RegExp> = {
  SELECT: /^(查询|查找|搜索|获取|查|找|select|find|get|fetch)\b/i,
  INSERT: /^(插入|新增|添加|insert|add)\b/i,
  UPDATE: /^(更新|修改|update|modify|set)\b/i,
  DELETE: /^(删除|移除|delete|remove)\b/i,
}

/** 识别操作类型 */
const detectOperation = (text: string): SQLOperationType | null => {
  for (const [op, regex] of Object.entries(operationKeywords)) {
    if (regex.test(text)) return op as SQLOperationType
  }
  return null
}

/** 提取表名 */
const extractTableName = (text: string): string | null => {
  // 中文：从 xxx 表、xxx 表的、向 xxx 表、到 xxx 表
  const zhPatterns = [
    /(?:从|在|向|到|往)\s*(\w+)\s*表/,
    /(\w+)\s*表(?:的|中|里)/,
    /(\w+)\s*表/,
  ]
  for (const pattern of zhPatterns) {
    const match = text.match(pattern)
    if (match) return match[1]
  }

  // 英文：from xxx、into xxx、table xxx、update xxx set
  const enPatterns = [
    /\bfrom\s+(\w+)/i,
    /\binto\s+(\w+)/i,
    /\btable\s+(\w+)/i,
    /\b(?:update|modify)\s+(\w+)/i,
    /\b(?:delete|remove)\s+(?:from\s+)?(\w+)/i,
  ]
  for (const pattern of enPatterns) {
    const match = text.match(pattern)
    if (match) return match[1]
  }

  return null
}

/** 提取查询字段（SELECT 用） */
const extractFields = (text: string): string[] => {
  // 中文：的 name, age 字段 / 的 name 和 age
  const zhMatch = text.match(/的\s*([\w\s,，、和]+?)\s*(?:字段|列|$)/)
  if (zhMatch) {
    return zhMatch[1]
      .split(/[,，、和\s]+/)
      .map(f => f.trim())
      .filter(Boolean)
  }

  // 英文：select name, age from / fields name, age
  const enMatch = text.match(/\b(?:select|get|find|fetch)\s+([\w\s,]+?)\s+(?:from|in)\b/i)
  if (enMatch) {
    const fieldStr = enMatch[1].trim()
    // 排除操作关键词被误识别为字段
    if (/^(all|everything|\*)$/i.test(fieldStr)) return ['*']
    return fieldStr
      .split(/[,\s]+/)
      .map(f => f.trim())
      .filter(Boolean)
  }

  return ['*']
}

/** 提取键值对（INSERT/UPDATE 用） */
const extractKeyValuePairs = (text: string): Record<string, string> => {
  const result: Record<string, string> = {}

  // 匹配 field=value 模式（支持中文值）
  const pairRegex = /(\w+)\s*[=＝]\s*([^\s,，]+)/g
  let match: RegExpExecArray | null

  // 先尝试在"设置"/"set"之后的部分提取
  const setSection = text.match(/(?:设置|set)\s+(.+?)(?:\s+(?:条件|其中|where)|$)/i)
  const searchText = setSection ? setSection[1] : text

  while ((match = pairRegex.exec(searchText)) !== null) {
    result[match[1]] = match[2]
  }

  return result
}

/** 提取 WHERE 条件 */
const extractConditions = (text: string): WhereCondition[] => {
  const conditions: WhereCondition[] = []

  // 定位条件部分
  const condSection = text.match(/(?:条件|其中|where|当|如果)\s+(.+)/i)
  if (!condSection) {
    // 尝试匹配 DELETE 的 "xxx 中 field=value 的记录"
    const deleteMatch = text.match(/中\s+([\w\s=<>!]+?)\s*的\s*(?:记录|数据)/)
    if (!deleteMatch) return conditions
    parseConditionText(deleteMatch[1], conditions)
    return conditions
  }

  parseConditionText(condSection[1], conditions)
  return conditions
}

/** 从文本中解析条件表达式 */
const parseConditionText = (text: string, conditions: WhereCondition[]) => {
  // 匹配 field op value 模式
  const condRegex = /(\w+)\s*(>=|<=|!=|<>|>|<|=|＝)\s*([^\s,，和&]+)/g
  let match: RegExpExecArray | null

  while ((match = condRegex.exec(text)) !== null) {
    const operator = normalizeOperator(match[2])
    conditions.push({
      field: match[1],
      operator,
      value: match[3],
    })
  }

  // 匹配 LIKE 模式：field 包含 value
  const likeRegex = /(\w+)\s*(?:包含|含有|like)\s+([^\s,，和&]+)/gi
  while ((match = likeRegex.exec(text)) !== null) {
    conditions.push({
      field: match[1],
      operator: 'LIKE',
      value: match[2],
    })
  }

  // 匹配 IS NULL：field 为空
  const nullRegex = /(\w+)\s*(?:为空|is\s+null)/gi
  while ((match = nullRegex.exec(text)) !== null) {
    conditions.push({
      field: match[1],
      operator: 'IS NULL',
      value: '',
    })
  }
}

/** 标准化操作符 */
const normalizeOperator = (op: string): ConditionOperator => {
  const map: Record<string, ConditionOperator> = {
    '=': '=',
    '＝': '=',
    '!=': '!=',
    '<>': '!=',
    '>': '>',
    '<': '<',
    '>=': '>=',
    '<=': '<=',
  }
  return map[op] ?? '='
}

/** 提取 ORDER BY */
const extractOrderBy = (text: string): { field?: string; direction?: 'ASC' | 'DESC' } => {
  // 中文：按 xxx 排序 / 按 xxx 升序/降序
  const zhMatch = text.match(/按\s*(\w+)\s*(?:排序)?\s*(升序|降序|asc|desc)?/i)
  if (zhMatch) {
    return {
      field: zhMatch[1],
      direction: /降序|desc/i.test(zhMatch[2] ?? '') ? 'DESC' : 'ASC',
    }
  }

  // 英文：order by xxx asc/desc
  const enMatch = text.match(/order\s+by\s+(\w+)\s*(asc|desc)?/i)
  if (enMatch) {
    return {
      field: enMatch[1],
      direction: /desc/i.test(enMatch[2] ?? '') ? 'DESC' : 'ASC',
    }
  }

  return {}
}

/** 提取 LIMIT */
const extractLimit = (text: string): number | undefined => {
  // 中文：前 N 条、限制 N 条、取 N 条
  const zhMatch = text.match(/(?:前|限制|取)\s*(\d+)\s*条/)
  if (zhMatch) return parseInt(zhMatch[1], 10)

  // 英文：limit N、top N
  const enMatch = text.match(/\b(?:limit|top)\s+(\d+)/i)
  if (enMatch) return parseInt(enMatch[1], 10)

  return undefined
}

/** 将自然语言文本解析为 FormInput */
export const parseNaturalLanguage = (text: string): ParseResult => {
  const trimmed = text.trim()
  if (!trimmed) {
    return { success: false, error: '请输入描述文本' }
  }

  // 识别操作类型
  const operationType = detectOperation(trimmed)
  if (!operationType) {
    return {
      success: false,
      error: '无法识别操作类型，请以"查询"、"插入"、"更新"或"删除"开头',
    }
  }

  // 提取表名
  const tableName = extractTableName(trimmed)
  if (!tableName) {
    return {
      success: false,
      error: '无法识别表名，请包含"xxx 表"或"from xxx"',
    }
  }

  // 根据操作类型提取不同信息
  const conditions = extractConditions(trimmed)

  if (operationType === 'SELECT') {
    const fields = extractFields(trimmed)
    const { field: orderBy, direction: orderDirection } = extractOrderBy(trimmed)
    const limit = extractLimit(trimmed)

    return {
      success: true,
      input: {
        operationType,
        tableName,
        fields,
        conditions,
        values: {},
        orderBy,
        orderDirection,
        limit,
      },
    }
  }

  if (operationType === 'INSERT') {
    const values = extractKeyValuePairs(trimmed)
    if (Object.keys(values).length === 0) {
      return {
        success: false,
        error: '请提供插入的数据，格式如：name=张三, age=25',
      }
    }
    return {
      success: true,
      input: {
        operationType,
        tableName,
        fields: [],
        conditions: [],
        values,
      },
    }
  }

  if (operationType === 'UPDATE') {
    const values = extractKeyValuePairs(trimmed)
    if (Object.keys(values).length === 0) {
      return {
        success: false,
        error: '请提供更新的数据，格式如：设置 name=张三, age=25',
      }
    }
    return {
      success: true,
      input: {
        operationType,
        tableName,
        fields: [],
        conditions,
        values,
      },
    }
  }

  // DELETE
  return {
    success: true,
    input: {
      operationType,
      tableName,
      fields: [],
      conditions,
      values: {},
    },
  }
}
