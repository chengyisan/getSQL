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
        </div>
        <InputForm @generate="handleGenerate" />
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
          <el-icon :size="48" color="#909399">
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
import InputForm from './components/inputForm.vue'
import SQLDisplay from './components/sqlDisplay.vue'
import { generateSQL } from '../utils/sqlGenerator'
import type { FormInput, SQLResult } from '../types'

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
  background-color: #f5f7fa;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.app-subtitle {
  margin: 4px 0 0 0;
  font-size: 14px;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.section {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.section-header {
  margin-bottom: 12px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.placeholder-box {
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

.placeholder-box p {
  margin: 12px 0 0 0;
  font-size: 14px;
}
</style>
