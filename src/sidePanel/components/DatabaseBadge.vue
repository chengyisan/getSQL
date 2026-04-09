<template>
  <div class="database-badges">
    <span
      v-for="db in ALL_DATABASES"
      :key="db"
      class="db-badge"
      :class="{ supported: isSupported(db) }"
    >
      {{ DB_LABELS[db] }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { DatabaseType } from '../../types'

const props = defineProps<{
  databases: DatabaseType[]
}>()

const ALL_DATABASES: DatabaseType[] = ['mysql', 'postgresql', 'sqlserver', 'oracle']

const DB_LABELS: Record<DatabaseType, string> = {
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  sqlserver: 'SQL Server',
  oracle: 'Oracle',
}

const isSupported = (db: DatabaseType): boolean => props.databases.includes(db)
</script>

<style scoped>
.database-badges {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.db-badge {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 10px;
  font-size: 11px;
  line-height: 18px;
  font-weight: 500;
  border: 1px solid var(--color-border-light);
  color: var(--color-text-muted);
  background: transparent;
  opacity: 0.5;
  transition: all 0.15s ease;
}

.db-badge.supported {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  opacity: 1;
}
</style>
