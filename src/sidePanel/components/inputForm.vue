<template>
  <el-form label-position="top" @submit.prevent="handleGenerate">
    <!-- 表名 -->
    <el-form-item label="表名" required>
      <el-input v-model="formData.tableName" placeholder="例如：users" />
    </el-form-item>

    <!-- 查询字段 -->
    <el-form-item label="查询字段">
      <el-input
        v-model="fieldsText"
        placeholder="逗号分隔，留空或 * 表示全部字段"
      />
    </el-form-item>

    <!-- WHERE 条件 -->
    <el-form-item label="WHERE 条件">
      <div class="conditions-list">
        <div
          v-for="(condition, index) in formData.conditions"
          :key="index"
          class="condition-row"
        >
          <el-input
            v-model="condition.field"
            placeholder="字段名"
            class="condition-field"
          />
          <el-select
            v-model="condition.operator"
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
            class="condition-value"
          />
          <el-button
            :icon="Delete"
            type="danger"
            text
            @click="removeCondition(index)"
          />
        </div>
      </div>
      <el-button type="primary" text :icon="Plus" @click="addCondition">
        添加条件
      </el-button>
    </el-form-item>

    <!-- ORDER BY -->
    <el-form-item label="排序">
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

    <!-- LIMIT -->
    <el-form-item label="限制数量">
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
import type { FormInput, ConditionOperator, WhereCondition } from '../../types'

const emit = defineEmits<{
  generate: [input: FormInput]
}>()

const operators: ConditionOperator[] = [
  '=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'IS NULL', 'IS NOT NULL',
]

const isNullOperator = (op: ConditionOperator) =>
  op === 'IS NULL' || op === 'IS NOT NULL'

const formData = reactive({
  tableName: '',
  fieldsText: '',
  conditions: [] as WhereCondition[],
  orderBy: '',
  orderDirection: 'ASC' as 'ASC' | 'DESC',
  limit: undefined as number | undefined,
})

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

const handleGenerate = () => {
  const fields = formData.fieldsText.trim()
    ? formData.fieldsText.split(',').map((f) => f.trim()).filter(Boolean)
    : ['*']

  const input: FormInput = {
    operationType: 'SELECT',
    tableName: formData.tableName.trim(),
    fields,
    conditions: formData.conditions.filter((c) => c.field.trim() !== ''),
    values: {},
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

.condition-field {
  flex: 2;
}

.condition-operator {
  flex: 1.5;
  min-width: 110px;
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
</style>
