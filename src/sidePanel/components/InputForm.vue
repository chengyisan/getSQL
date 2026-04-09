<template>
  <el-form label-position="top" @submit.prevent="handleGenerate">
    <!-- 操作类型 -->
    <el-form-item label="操作类型">
      <el-radio-group v-model="formData.operationType">
        <el-radio-button value="SELECT">SELECT</el-radio-button>
        <el-radio-button value="INSERT">INSERT</el-radio-button>
        <el-radio-button value="UPDATE">UPDATE</el-radio-button>
        <el-radio-button value="DELETE">DELETE</el-radio-button>
      </el-radio-group>
    </el-form-item>

    <!-- 表名 -->
    <el-form-item label="表名" required>
      <el-input v-model="formData.tableName" placeholder="例如：users" />
    </el-form-item>

    <!-- SELECT：查询字段 -->
    <el-form-item v-if="isSelect" label="查询字段">
      <el-input
        v-model="fieldsText"
        placeholder="逗号分隔，留空或 * 表示全部字段"
      />
    </el-form-item>

    <!-- INSERT / UPDATE：字段-值对 -->
    <el-form-item
      v-if="isInsert || isUpdate"
      :label="isInsert ? '插入数据' : '更新数据'"
    >
      <div class="value-pairs-list">
        <div
          v-for="(pair, index) in formData.valuePairs"
          :key="index"
          class="value-pair-row"
        >
          <el-input
            v-model="pair.field"
            placeholder="字段名"
            :aria-label="`第 ${index + 1} 行的字段名`"
            class="pair-field"
          />
          <el-input
            v-model="pair.value"
            placeholder="值"
            :aria-label="`第 ${index + 1} 行的值`"
            class="pair-value"
          />
          <el-button
            :icon="Delete"
            type="danger"
            text
            :aria-label="`删除第 ${index + 1} 行数据`"
            @click="removeValuePair(index)"
          />
        </div>
      </div>
      <el-button type="primary" text :icon="Plus" @click="addValuePair">
        添加字段
      </el-button>
    </el-form-item>

    <!-- SELECT / UPDATE / DELETE：WHERE 条件 -->
    <el-form-item v-if="!isInsert" label="WHERE 条件">
      <div class="conditions-list">
        <div
          v-for="(condition, index) in formData.conditions"
          :key="index"
          class="condition-row"
        >
          <el-input
            v-model="condition.field"
            placeholder="字段名"
            :aria-label="`第 ${index + 1} 个条件的字段名`"
            class="condition-field"
          />
          <el-select
            v-model="condition.operator"
            :aria-label="`第 ${index + 1} 个条件的操作符`"
            class="condition-operator"
          >
            <el-option
              v-for="op in operators"
              :key="op"
              :label="op"
              :value="op"
            />
          </el-select>
          <el-input
            v-if="!isNullOperator(condition.operator)"
            v-model="condition.value"
            placeholder="值"
            :aria-label="`第 ${index + 1} 个条件的值`"
            class="condition-value"
          />
          <el-button
            :icon="Delete"
            type="danger"
            text
            :aria-label="`删除第 ${index + 1} 个条件`"
            @click="removeCondition(index)"
          />
        </div>
      </div>
      <el-button type="primary" text :icon="Plus" @click="addCondition">
        添加条件
      </el-button>
    </el-form-item>

    <!-- SELECT：ORDER BY -->
    <el-form-item v-if="isSelect" label="排序">
      <div class="order-row">
        <el-input
          v-model="formData.orderBy"
          placeholder="排序字段（可选）"
          class="order-field"
        />
        <el-select
          v-model="formData.orderDirection"
          class="order-direction"
          :disabled="!formData.orderBy"
        >
          <el-option label="ASC 升序" value="ASC" />
          <el-option label="DESC 降序" value="DESC" />
        </el-select>
      </div>
    </el-form-item>

    <!-- SELECT：LIMIT -->
    <el-form-item v-if="isSelect" label="限制数量">
      <el-input-number
        v-model="formData.limit"
        :min="0"
        :max="100000"
        placeholder="不限制"
        controls-position="right"
        style="width: 100%"
      />
    </el-form-item>

    <!-- 生成按钮 -->
    <el-form-item>
      <el-button
        type="primary"
        style="width: 100%"
        :disabled="!formData.tableName.trim()"
        @click="handleGenerate"
      >
        生成 SQL
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { Plus, Delete } from '@element-plus/icons-vue'
import type { FormInput, ConditionOperator, WhereCondition, SQLOperationType } from '../../types'

const emit = defineEmits<{
  generate: [input: FormInput]
}>()

const operators: ConditionOperator[] = [
  '=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'IS NULL', 'IS NOT NULL',
]

const isNullOperator = (op: ConditionOperator) =>
  op === 'IS NULL' || op === 'IS NOT NULL'

interface ValuePair {
  field: string
  value: string
}

const formData = reactive({
  operationType: 'SELECT' as SQLOperationType,
  tableName: '',
  fieldsText: '',
  conditions: [] as WhereCondition[],
  valuePairs: [] as ValuePair[],
  orderBy: '',
  orderDirection: 'ASC' as 'ASC' | 'DESC',
  limit: undefined as number | undefined,
})

const isSelect = computed(() => formData.operationType === 'SELECT')
const isInsert = computed(() => formData.operationType === 'INSERT')
const isUpdate = computed(() => formData.operationType === 'UPDATE')

const fieldsText = computed({
  get: () => formData.fieldsText,
  set: (val: string) => { formData.fieldsText = val },
})

const addCondition = () => {
  formData.conditions.push({ field: '', operator: '=', value: '' })
}

const removeCondition = (index: number) => {
  formData.conditions.splice(index, 1)
}

const addValuePair = () => {
  formData.valuePairs.push({ field: '', value: '' })
}

const removeValuePair = (index: number) => {
  formData.valuePairs.splice(index, 1)
}

/** 将 valuePairs 数组转为 Record<string, string> */
const buildValues = (): Record<string, string> => {
  const result: Record<string, string> = {}
  for (const pair of formData.valuePairs) {
    if (pair.field.trim()) {
      result[pair.field.trim()] = pair.value
    }
  }
  return result
}

const handleGenerate = () => {
  const fields = formData.fieldsText.trim()
    ? formData.fieldsText.split(',').map((f) => f.trim()).filter(Boolean)
    : ['*']

  const input: FormInput = {
    operationType: formData.operationType,
    tableName: formData.tableName.trim(),
    fields,
    conditions: formData.conditions.filter((c) => c.field.trim() !== ''),
    values: buildValues(),
    orderBy: formData.orderBy.trim() || undefined,
    orderDirection: formData.orderDirection,
    limit: formData.limit,
  }

  emit('generate', input)
}
</script>

<style scoped>
.conditions-list {
  width: 100%;
  margin-bottom: 8px;
}

.condition-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.condition-row :deep(.el-button) {
  min-width: 36px;
  min-height: 36px;
}

.condition-field {
  flex: 2;
}

.condition-operator {
  flex: 1.5;
  min-width: 90px;
}

.condition-value {
  flex: 2;
}

.order-row {
  display: flex;
  gap: 8px;
  width: 100%;
}

.order-field {
  flex: 2;
}

.order-direction {
  flex: 1;
  min-width: 120px;
}

.value-pairs-list {
  width: 100%;
  margin-bottom: 8px;
}

.value-pair-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.value-pair-row :deep(.el-button) {
  min-width: 36px;
  min-height: 36px;
}

.pair-field {
  flex: 1;
}

.pair-value {
  flex: 1;
}
</style>
