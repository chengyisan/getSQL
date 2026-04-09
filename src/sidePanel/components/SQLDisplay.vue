<template>
  <div class="sql-display">
    <!-- 空状态 -->
    <div v-if="!result" class="empty-state">
      <el-icon :size="48" class="empty-icon">
        <Document />
      </el-icon>
      <p>输入条件后点击「生成 SQL」</p>
    </div>

    <!-- SQL 展示 -->
    <template v-else>
      <div class="sql-toolbar">
        <el-tag type="info" size="small">{{ result.operationType }}</el-tag>
        <div class="toolbar-actions">
          <el-button
            :icon="CopyDocument"
            text
            size="small"
            @click="handleCopy"
          >
            复制
          </el-button>
          <el-button
            :icon="Download"
            text
            size="small"
            @click="handleExport"
          >
            导出
          </el-button>
        </div>
      </div>

      <!-- 验证错误提示 -->
      <el-alert
        v-if="!result.isValid"
        type="error"
        :title="result.validationError ?? '语法验证未通过'"
        :closable="false"
        show-icon
        class="validation-alert"
      />

      <pre class="sql-code" v-html="highlightedSQL" aria-label="生成的 SQL 语句" tabindex="0"></pre>

      <!-- 数据库兼容性标签 -->
      <DatabaseBadge :databases="result.supportedDatabases" class="compat-badges" />

      <span class="sr-only" role="status" aria-live="polite">{{ copyStatus }}</span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Document, CopyDocument, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import DatabaseBadge from './DatabaseBadge.vue'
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

const copyStatus = ref('')

const handleCopy = async () => {
  if (!props.result) return

  try {
    await navigator.clipboard.writeText(props.result.sql)
    copyStatus.value = '已复制到剪贴板'
    ElMessage.success('已复制到剪贴板')
  } catch {
    copyStatus.value = '复制失败，请手动复制'
    ElMessage.error('复制失败，请手动复制')
  }
}

const handleExport = () => {
  if (!props.result) return

  const blob = new Blob([props.result.sql], { type: 'application/sql;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `query_${Date.now()}.sql`
  link.click()
  URL.revokeObjectURL(url)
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
  padding: 24px 16px;
  background: var(--color-bg-page);
  border-radius: 6px;
  color: var(--color-text-muted);
  text-align: center;
}

.empty-state p {
  margin: 12px 0 0 0;
  font-size: 14px;
}

.empty-icon {
  color: var(--color-text-muted);
}

.sql-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.toolbar-actions {
  display: flex;
  gap: 4px;
}

.sql-code {
  background: var(--color-bg-code);
  color: var(--color-text-code);
  padding: 12px;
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
  color: var(--color-sql-keyword);
  font-weight: 600;
}

.sql-code :deep(.sql-string) {
  color: var(--color-sql-string);
}

.sql-code :deep(.sql-number) {
  color: var(--color-sql-number);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.validation-alert {
  margin-bottom: 8px;
}

.compat-badges {
  margin-top: 8px;
}
</style>
