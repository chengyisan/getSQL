<template>
  <div class="natural-input">
    <el-input
      v-model="inputText"
      type="textarea"
      :autosize="{ minRows: 3, maxRows: 8 }"
      placeholder="用自然语言描述你需要的 SQL，例如：&#10;查询 users 表的 name, age 字段&#10;向 orders 表插入 name=张三, amount=100&#10;更新 users 表设置 status=active 条件 id=1&#10;删除 users 表中 status=inactive 的记录"
      aria-label="自然语言输入"
      :aria-describedby="errorMessage ? 'parse-error-msg' : undefined"
      @keydown.ctrl.enter="handleGenerate"
    />

    <!-- 错误提示 -->
    <el-alert
      v-if="errorMessage"
      id="parse-error-msg"
      :title="errorMessage"
      type="warning"
      show-icon
      :closable="false"
      class="parse-error"
    />

    <!-- 语法提示 -->
    <div class="syntax-hints">
      <p class="hint-title">支持的语法：</p>
      <ul class="hint-list">
        <li><span class="hint-keyword">查询</span> {表名} 表的 {字段} 字段</li>
        <li><span class="hint-keyword">插入</span> {表名} 表 {字段=值, ...}</li>
        <li><span class="hint-keyword">更新</span> {表名} 表 设置 {字段=值} 条件 {条件}</li>
        <li><span class="hint-keyword">删除</span> {表名} 表中 {条件} 的记录</li>
      </ul>
    </div>

    <!-- 生成按钮 -->
    <el-button
      type="primary"
      style="width: 100%"
      :disabled="!inputText.trim()"
      @click="handleGenerate"
    >
      生成 SQL
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { parseNaturalLanguage } from '../../utils/naturalLanguageParser'
import type { FormInput } from '../../types'

const emit = defineEmits<{
  generate: [input: FormInput]
}>()

const inputText = ref('')
const errorMessage = ref('')

const handleGenerate = () => {
  errorMessage.value = ''

  const result = parseNaturalLanguage(inputText.value)

  if (!result.success || !result.input) {
    errorMessage.value = result.error ?? '解析失败，请检查输入格式'
    return
  }

  emit('generate', result.input)
}
</script>

<style scoped>
.natural-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.parse-error {
  padding: 8px 12px;
}

.syntax-hints {
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.hint-title {
  margin: 0 0 4px 0;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.hint-list {
  margin: 0;
  padding-left: 16px;
}

.hint-list li {
  margin-bottom: 2px;
}

.hint-keyword {
  color: var(--color-primary);
  font-weight: 500;
}
</style>
