# getSQL

一个 Chrome 浏览器插件，根据输入条件生成 SQL 语句，支持 MySQL、PostgreSQL、SQL Server、Oracle 等多种数据库。

## 功能

- 结构化表单输入 / 自然语言输入，两种方式自由切换
- 支持 SELECT、INSERT、UPDATE、DELETE 语句生成
- SQL 语法高亮展示 + 自动验证
- 数据库兼容性标注
- 历史记录（最近 10 条）
- 一键复制 / 导出为 .sql 文件

## 技术栈

Vue 3 + TypeScript + Vite + Element Plus + Tailwind CSS + Pinia

Chrome Manifest V3 + Side Panel API

## 开发

```bash
pnpm install    # 安装依赖
pnpm dev        # 启动开发服务器
pnpm build      # 构建
```

## 安装插件

1. 运行 `pnpm build`
2. 打开 Chrome → `chrome://extensions/` → 开启开发者模式
3. 点击「加载已解压的扩展程序」→ 选择 `dist/` 目录
4. 点击插件图标打开侧边栏
