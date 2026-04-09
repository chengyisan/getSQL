# getSQL - Chrome 浏览器插件需求规格说明书

## 项目概述

一个 Chrome 浏览器插件，根据用户输入的条件生成对应的 SQL 语句，支持多种数据库类型。

## 核心功能

### 1. SQL 生成能力

#### 1.1 数据库支持

- 支持多种数据库类型：MySQL、PostgreSQL、SQL Server、Oracle 等
- 在展示页面中标明每条 SQL 语句支持的数据库类型

#### 1.2 输入方式

- **结构化表单输入**：通过选择表名、字段、条件等方式构建 SQL
- **自然语言输入**：通过描述性文字生成 SQL（基于规则匹配，不使用 AI）
- 支持两种输入方式自由切换

#### 1.3 SQL 语句类型（初版）

- SELECT（查询）
- INSERT（插入）
- UPDATE（更新）
- DELETE（删除）

### 2. 数据库结构信息

#### 2.1 初版方案

- 从用户输入条件中获取数据库结构信息
- 用户在输入时需要提供表结构相关信息

#### 2.2 待开发功能

- 直接连接数据库读取 schema
- 上传数据库 schema 文件
- 支持复杂查询（JOIN、子查询、聚合函数等）

### 3. SQL 验证

#### 3.1 验证方式

- 使用 SQL parser 库（`node-sql-parser`）进行语法验证
- 验证 SQL 语法正确性
- 在生成后自动检查，如有错误给出提示

#### 3.2 验证范围

- 语法结构正确性
- 不验证表名/字段名真实存在性（需要数据库连接）

### 4. 用户界面

#### 4.1 展示位置

- Chrome 浏览器侧边栏（Side Panel）
- 可在任意网页使用

#### 4.2 主要功能区

- 输入区（表单/自然语言切换）
- SQL 展示区（带语法高亮）
- 数据库兼容性标签
- 历史记录列表
- 操作按钮（复制、导出、清空等）

### 5. 历史记录

#### 5.1 存储规则

- 保存最近 10 条生成的 SQL 语句
- 使用 Chrome Storage API 持久化存储
- 超过 10 条时自动删除最旧的记录

#### 5.2 历史记录信息

- SQL 语句内容
- 生成时间
- 数据库类型
- 输入条件（可选）

### 6. 导出功能

#### 6.1 初版支持

- **复制到剪贴板**：一键复制生成的 SQL
- **导出为文件**：下载为 `.sql` 文件

#### 6.2 待开发功能

- 直接执行 SQL（需要数据库连接）

## 技术栈

### 前端框架

- **Vue 3** + TypeScript
- **Composition API** + `<script setup>`
- **Element Plus**（UI 组件库）
- **Tailwind CSS**（辅助样式）
- **Vite**（构建工具）

### Chrome 插件

- **Manifest V3**
- **Side Panel API**（侧边栏）

### 核心依赖

- `node-sql-parser`：SQL 解析和验证
- `sql-formatter`：SQL 格式化
- `pinia`：状态管理

### 存储

- Chrome Storage API

## 项目结构

```
getSQL/
├── src/
│   ├── sidePanel/                 # 侧边栏页面
│   │   ├── App.vue               # 主应用组件
│   │   ├── main.ts               # 入口文件
│   │   ├── components/
│   │   │   ├── InputForm.vue     # 结构化表单输入
│   │   │   ├── NaturalInput.vue  # 自然语言输入
│   │   │   ├── SQLDisplay.vue    # SQL 展示区
│   │   │   ├── History.vue       # 历史记录
│   │   │   └── DatabaseBadge.vue # 数据库兼容性标签
│   │   ├── stores/
│   │   │   └── sqlStore.ts       # Pinia store
│   │   └── index.html
│   ├── background/                # 后台脚本
│   │   └── serviceWorker.ts
│   ├── utils/
│   │   ├── sqlGenerator.ts       # SQL 生成逻辑
│   │   ├── sqlValidator.ts       # SQL 验证
│   │   ├── databaseCompat.ts     # 数据库兼容性检查
│   │   └── storage.ts            # 历史记录存储
│   └── types/
│       └── index.ts              # TypeScript 类型定义
├── public/
│   ├── manifest.json             # Chrome 插件配置
│   └── icons/                    # 插件图标
├── docs/
│   ├── SPEC.md                   # 需求规格说明书（本文件）
│   └── TODO.md                   # 待开发功能清单
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 开发阶段

### 阶段 1：项目初始化 + 基础 UI 框架

- 初始化 Vue 3 + Vite 项目
- 配置 Chrome 插件 Manifest V3
- 搭建侧边栏基础布局
- 集成 Element Plus 和 Tailwind CSS

### 阶段 2：结构化表单输入 + SELECT 语句生成

- 实现表单输入组件
- 实现 SELECT 语句生成逻辑
- 实现 SQL 展示区（语法高亮）

### 阶段 3：INSERT/UPDATE/DELETE 支持

- 扩展表单支持增删改操作
- 实现 INSERT/UPDATE/DELETE 生成逻辑

### 阶段 4：自然语言输入（简单规则匹配）

- 实现自然语言输入组件
- 实现基于规则的自然语言解析
- 实现输入方式切换

### 阶段 5：历史记录 + 导出功能

- 实现历史记录存储（Chrome Storage API）
- 实现历史记录列表展示
- 实现复制到剪贴板功能
- 实现导出为 .sql 文件功能

### 阶段 6：SQL 验证 + 数据库兼容性标注

- 集成 `node-sql-parser` 进行语法验证
- 实现数据库兼容性检测逻辑
- 实现数据库标签展示

## 待开发功能清单

### 高优先级

- 连接数据库读取 schema
- 上传数据库 schema 文件
- 直接执行 SQL 功能

### 中优先级

- 复杂查询支持（JOIN、子查询、聚合函数）
- AI 能力集成（自然语言理解增强）
- 更多数据库类型支持

### 低优先级

- SQL 性能分析
- SQL 优化建议
- 多语言支持

### 开发体验

- **热更新支持（方案 B）**：集成 `@crxjs/vite-plugin`，实现 sidePanel Vue 组件 HMR 热替换、service worker 变更自动重载扩展。需确认与 Vite 8.x 的兼容性（可能需要 beta 版本）后实施。

## 非功能性需求

### 性能要求

- SQL 生成响应时间 < 500ms
- 历史记录加载时间 < 200ms
- 插件启动时间 < 1s

### 兼容性要求

- Chrome 浏览器版本 >= 88（支持 Manifest V3）
- 支持 Windows、macOS、Linux 系统

### 安全要求

- 不存储敏感数据库连接信息
- 历史记录仅存储在本地
- 不向外部服务器发送用户数据

## 开发规范

### 代码规范

- 使用 TypeScript 严格模式
- 函数式编程优先，避免使用 class
- 变量名语义化，不使用缩写
- 提前返回减少嵌套
- 使用 ESLint + Prettier 格式化代码

### Git 提交规范

- `feat`: 新功能
- `fix`: 修复 bug
- `refactor`: 重构
- `test`: 测试相关
- `docs`: 文档更新

### 注释规范

- 代码注释使用中文
- 注释解释"为什么"，不解释"是什么"
- 所有公开 API 必须有类型注解

## 验收标准

### 阶段 1 验收

- [ ]  插件可以在 Chrome 中加载
- [ ]  侧边栏可以正常打开
- [ ]  基础 UI 布局完整

### 阶段 2 验收

- [ ]  可以通过表单输入生成 SELECT 语句
- [ ]  SQL 语句有语法高亮
- [ ]  生成的 SQL 语法正确

### 阶段 3 验收

- [ ]  支持生成 INSERT/UPDATE/DELETE 语句
- [ ]  所有 CRUD 操作都能正确生成

### 阶段 4 验收

- [ ]  可以通过自然语言输入生成 SQL
- [ ]  两种输入方式可以切换
- [ ]  自然语言解析准确率 >= 80%

### 阶段 5 验收

- [ ]  历史记录可以正常保存和加载
- [ ]  最多保存 10 条记录
- [ ]  复制和导出功能正常工作

### 阶段 6 验收

- [ ]  SQL 语法验证功能正常
- [ ]  数据库兼容性标签正确显示
- [ ]  验证错误有清晰提示

## 项目里程碑

- **M1**（第 1-2 周）：完成阶段 1-2，实现基础查询功能
- **M2**（第 3-4 周）：完成阶段 3-4，实现完整 CRUD 和自然语言输入
- **M3**（第 5-6 周）：完成阶段 5-6，实现历史记录和验证功能
- **M4**（第 7 周）：测试、优化、发布初版

---

**文档版本**：v1.0
**创建日期**：2026-04-03
**最后更新**：2026-04-03
