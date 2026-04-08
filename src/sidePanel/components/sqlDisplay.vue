<template>
  <div class="sql-display">
    <!-- 空状态 -->
    <div v-if="!result" class="empty-state">
      <el-icon :size="48" color="#909399">
        <Document />
      </el-icon>
      <p>输入条件后点击「生成 SQL」</p>
    </div>

    <!-- SQL 展示 -->
    <template v-else>
      <div class="sql-toolbar">
        <el-tag type="info" size="small">{{ result.operationType }}</el-tag>
        <el-button
          :icon="CopyDocument"
          text
          size="small"
          @click="handleCopy"
        >
          复制
        </el-button>
      </div>
      <pre class="sql-code" v-html="highlightedSQL"></pre>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Document, CopyDocument } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { SQLResult } from '../../types'

const props = defineProps<{
  result: SQLResult | null
}>()

/** SQL 关键字列表 */
const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY',
  'HAVING', 'LIMIT', 'OFFSET', 'INSERT', 'INTO', 'VALUES', 'UPDATE',
  'SET', 'DELETE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON',
  'AS', 'IN', 'NOT', 'NULL', 'IS', 'LIKE', 'BETWEEN', 'EXISTS',
  'DISTINCT', 'ASC', 'DESC', 'CREATE', 'ALTER', 'DROP', 'TABLE',
  'INDEX', 'VIEW', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
]

/** 纯 CSS 语法高亮：用正则匹配关键字、字符串、数字 */
const highlightedSQL = computed(() => {
  if (!props.result) return ''

  let sql = escapeHtml(props.result.formattedSQL)

  // 字符串字面量（单引号包裹）
  sql = sql.replace(
    /&#39;([^]*?)&#39;/g,
    '<span class="sql-string">&#39;$1&#39;</span>',
  )

  // SQL 关键字（需要在字符串替换之后，避免替换字符串内容）
  const keywordPattern = new RegExp(
    `\\b(${SQL_KEYWORDS.join('|')})\\b`,
    'gi',
  )
  sql = sql.replace(keywordPattern, (match) => {
    // 跳过已在 <span> 内的关键字
    return `<span class="sql-keyword">${match.toUpperCase()}</span>`
  })

  // 数字
  sql = sql.replace(
    /\b(\d+)\b/g,
    '<span class="sql-number">$1</span>',
  )

  return sql
})

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const handleCopy = async () => {
  if (!props.result) return

  try {
    await navigator.clipboard.writeText(props.result.sql)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败，请手动复制')
  }
}
</script>

<style scoped>
.sql-display {
  min-height: 80px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  color: #909399;
  text-align: center;
}

.empty-state p {
  margin: 12px 0 0 0;
  font-size: 14px;
}

.sql-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.sql-code {
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 16px;
  border-radius: 6px;
  font-family: 'Cascadia Code', 'Fira Code', 'Consolas', monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}

.sql-code :deep(.sql-keyword) {
  color: #569cd6;
  font-weight: 600;
}

.sql-code :deep(.sql-string) {
  color: #ce9178;
}

.sql-code :deep(.sql-number) {
  color: #b5cea8;
}
</style>
