# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

getSQL 是一个 Chrome 浏览器插件（Manifest V3），通过侧边栏（Side Panel）提供 SQL 语句生成功能。用户可通过结构化表单或自然语言输入条件，生成支持多种数据库的 SQL 语句。

## 常用命令

```bash
pnpm install          # 安装依赖
pnpm build            # 类型检查 + 构建（vue-tsc -b && vite build）
pnpm dev              # 开发服务器（仅用于 UI 调试，不含 Chrome API）
```

构建产物在 `dist/` 目录，可直接作为 Chrome 扩展加载（chrome://extensions → 加载已解压的扩展程序）。

## 架构

这是一个多入口 Vite 项目，构建输出适配 Chrome 插件结构：

- **`src/sidePanel/`** — 侧边栏 Vue 应用（主入口），通过 `index.html` → `main.ts` → `App.vue` 启动
- **`src/background/serviceWorker.ts`** — Chrome 后台脚本，注册 Side Panel 行为
- **`src/utils/`** — 纯逻辑层：SQL 生成、验证、数据库兼容性检查、存储
- **`src/types/index.ts`** — 全局类型定义（DatabaseType、FormInput、SQLResult、HistoryItem 等）
- **`public/manifest.json`** — Chrome 插件配置，构建时原样复制到 dist

Vite 配置了自定义 `rollupOptions` 将两个入口分别输出到 `sidePanel/` 和 `background/` 子目录。`base: ''` 确保使用相对路径（Chrome 插件要求）。

## 技术栈

- Vue 3 + Composition API（`<script setup>`）+ TypeScript strict
- Element Plus（UI 组件）+ Tailwind CSS v4（辅助样式）
- Pinia（状态管理）
- Chrome Storage API（数据持久化）
- `node-sql-parser`（SQL 解析验证）+ `sql-formatter`（格式化）— 待安装

## 开发规范

- 目录名、文件名统一使用 **camelCase** 驼峰命名（框架强制要求的除外）
- Vue 组件文件使用 **PascalCase** 大驼峰命名（如 `InputForm.vue`、`SqlDisplay.vue`）
- Vue 组件使用 Composition API + `<script setup lang="ts">`
- 详细需求和分阶段开发计划见 `docs/SPEC.md`
- 设计上下文详见 `.impeccable.md`

## Design Context

### Users

团队内部工具，各种角色都会使用。在浏览器侧边栏中快速生成 SQL，需要简单直观、零学习成本。

### Brand Personality

简洁、友好、轻松 — 像 Notion 那样的现代感

### Design Principles

1. 空间即层次 — 用间距和留白建立视觉层级
2. 内容优先 — 侧边栏空间有限（~360px），每个像素为功能服务
3. 一致的节奏 — 统一间距系统（8px 基准）
4. 克制的装饰 — 颜色和阴影只在需要引导注意力时使用
5. 即时可用 — 表单紧凑但不拥挤，操作路径短

### Theme

亮色 + 暗色，跟随系统自动切换

- 设计上下文详见 `.impeccable.md`
