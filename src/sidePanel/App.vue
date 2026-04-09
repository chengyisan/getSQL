<template>
  <div class="app-container">
    <!-- 头部 -->
    <header class="app-header">
      <h1 class="app-title">getSQL</h1>
      <p class="app-subtitle">SQL 语句生成器</p>
    </header>

    <!-- 主内容区 -->
    <main class="app-main">
      <!-- 输入区 -->
      <section class="section input-section">
        <div class="section-header">
          <h2 class="section-title">输入条件</h2>
          <el-radio-group v-model="inputMode" size="small" class="mode-switch" aria-label="输入方式">
            <el-radio-button value="form">表单</el-radio-button>
            <el-radio-button value="natural">自然语言</el-radio-button>
          </el-radio-group>
        </div>
        <InputForm v-if="inputMode === 'form'" @generate="handleGenerate" />
        <NaturalInput v-else @generate="handleGenerate" />
      </section>

      <!-- SQL 展示区 -->
      <section class="section sql-section">
        <div class="section-header">
          <h2 class="section-title">生成的 SQL</h2>
        </div>
        <SQLDisplay :result="sqlResult" />
      </section>

      <!-- 历史记录 -->
      <section class="section history-section">
        <div class="section-header">
          <h2 class="section-title">历史记录</h2>
          <div class="history-switch">
            <span class="switch-label">记录</span>
            <el-switch v-model="historyEnabled" size="small" @change="handleSwitchChange" />
          </div>
        </div>
        <HistoryList ref="historyListRef" />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import InputForm from './components/InputForm.vue'
import NaturalInput from './components/NaturalInput.vue'
import SQLDisplay from './components/SQLDisplay.vue'
import HistoryList from './components/HistoryList.vue'
import { generateSQL } from '../utils/sqlGenerator'
import { saveHistoryItem, getHistoryEnabled, setHistoryEnabled } from '../utils/storage'
import type { FormInput, SQLResult, InputMode } from '../types'

const inputMode = ref<InputMode>('form')
const sqlResult = ref<SQLResult | null>(null)
const historyEnabled = ref(true)
const historyListRef = ref<InstanceType<typeof HistoryList> | null>(null)

onMounted(async () => {
  historyEnabled.value = await getHistoryEnabled()
})

const handleSwitchChange = (value: boolean | string | number) => {
  setHistoryEnabled(value as boolean)
}

const handleGenerate = async (input: FormInput) => {
  const result = generateSQL(input)
  sqlResult.value = result

  if (!historyEnabled.value) return

  await saveHistoryItem({
    id: crypto.randomUUID(),
    sql: result.sql,
    formattedSQL: result.formattedSQL,
    operationType: result.operationType,
    supportedDatabases: result.supportedDatabases,
    createdAt: Date.now(),
  })

  historyListRef.value?.refresh()
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: var(--color-bg-page);
}

.app-header {
  background: var(--color-primary);
  color: var(--color-text-on-primary);
  padding: 12px 16px;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.app-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.app-subtitle {
  margin: 0;
  font-size: 12px;
  color: var(--color-text-on-primary-secondary);
}

.app-main {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

/* 输入区紧凑，作为主交互区 */
.input-section {
  padding: 12px;
  margin-bottom: 8px;
}

.section {
  background: var(--color-bg-card);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  border: 1px solid var(--color-border);
}

.section-header {
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px;
}

.mode-switch {
  flex-shrink: 0;
}

.section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.history-switch {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.switch-label {
  font-size: 12px;
  color: var(--color-text-muted);
}
</style>
