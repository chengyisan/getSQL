<template>
  <div class="history-list">
    <!-- 空状态 -->
    <div v-if="historyItems.length === 0" class="empty-state">
      <el-icon :size="36" class="empty-icon">
        <Clock />
      </el-icon>
      <p>暂无历史记录</p>
    </div>

    <!-- 历史记录列表 -->
    <template v-else>
      <div
        v-for="item in historyItems"
        :key="item.id"
        class="history-item"
      >
        <div class="item-header">
          <el-tag size="small" :type="tagType(item.operationType)">
            {{ item.operationType }}
          </el-tag>
          <span class="item-time">{{ formatTime(item.createdAt) }}</span>
        </div>
        <pre class="item-sql">{{ truncateSQL(item.sql) }}</pre>
        <div class="item-actions">
          <el-button text size="small" :icon="CopyDocument" @click="handleCopy(item)">
            复制
          </el-button>
          <el-button text size="small" type="danger" :icon="Delete" @click="handleDelete(item.id)">
            删除
          </el-button>
        </div>
      </div>

      <!-- 清空所有 -->
      <el-button
        text
        size="small"
        type="danger"
        class="clear-all-btn"
        @click="handleClearAll"
      >
        清空所有记录
      </el-button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Clock, CopyDocument, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getHistoryList, removeHistoryItem, clearHistory } from '../../utils/storage'
import type { HistoryItem, SQLOperationType } from '../../types'

const historyItems = ref<HistoryItem[]>([])

const tagType = (type: SQLOperationType) => {
  const map: Record<SQLOperationType, 'info' | 'success' | 'warning' | 'danger'> = {
    SELECT: 'info',
    INSERT: 'success',
    UPDATE: 'warning',
    DELETE: 'danger',
  }
  return map[type]
}

const truncateSQL = (sql: string, maxLength = 80): string =>
  sql.length > maxLength ? `${sql.slice(0, maxLength)}...` : sql

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}-${day} ${hours}:${minutes}`
}

const loadHistory = async () => {
  historyItems.value = await getHistoryList()
}

const handleCopy = async (item: HistoryItem) => {
  try {
    await navigator.clipboard.writeText(item.sql)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败，请手动复制')
  }
}

const handleDelete = async (id: string) => {
  await removeHistoryItem(id)
  await loadHistory()
}

const handleClearAll = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有历史记录吗？', '确认', {
      confirmButtonText: '清空',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await clearHistory()
    await loadHistory()
  } catch {
    // 用户取消
  }
}

/** 供父组件调用刷新列表 */
const refresh = () => loadHistory()

defineExpose({ refresh })

onMounted(loadHistory)
</script>

<style scoped>
.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  margin: 8px 0 0 0;
  font-size: 13px;
}

.empty-icon {
  color: var(--color-text-muted);
}

.history-item {
  padding: 8px 10px;
  border: 1px solid var(--color-border-light);
  border-radius: 6px;
  background: var(--color-bg-page);
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.item-time {
  font-size: 12px;
  color: var(--color-text-muted);
}

.item-sql {
  margin: 0;
  font-family: 'Cascadia Code', 'Fira Code', 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.5;
  color: var(--color-text-secondary);
  white-space: pre-wrap;
  word-break: break-word;
}

.item-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 4px;
}

.clear-all-btn {
  align-self: center;
  margin-top: 4px;
}
</style>
