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

      <!-- 历史记录占位 -->
      <section class="section history-section">
        <div class="section-header">
          <h2 class="section-title">历史记录</h2>
        </div>
        <div class="placeholder-box">
          <el-icon :size="48" class="icon-muted">
            <Clock />
          </el-icon>
          <p>历史记录组件（待实现）</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Clock } from '@element-plus/icons-vue'
import InputForm from './components/InputForm.vue'
import NaturalInput from './components/NaturalInput.vue'
import SQLDisplay from './components/SQLDisplay.vue'
import { generateSQL } from '../utils/sqlGenerator'
import type { FormInput, SQLResult, InputMode } from '../types'

const inputMode = ref<InputMode>('form')
const sqlResult = ref<SQLResult | null>(null)

const handleGenerate = (input: FormInput) => {
  sqlResult.value = generateSQL(input)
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

.placeholder-box {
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

.placeholder-box p {
  margin: 8px 0 0 0;
  font-size: 13px;
}

.icon-muted {
  color: var(--color-text-muted);
}
</style>
