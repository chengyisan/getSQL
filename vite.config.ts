import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'
import { readFileSync, writeFileSync, rmSync, copyFileSync } from 'fs'

const targetBrowser = process.env.TARGET_BROWSER ?? 'chrome'
const outDir = `dist/${targetBrowser}`

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    {
      // Vite 对 HTML 入口的处理在 Rollup 之外，generateBundle 无法拦截，
      // 因此在 closeBundle 阶段读取 HTML、修正资源引用路径后写入正确位置，并清理残留的 src/ 目录
      name: 'moveSidePanelHtml',
      closeBundle() {
        const src = resolve(__dirname, `${outDir}/src/sidePanel/index.html`)
        const dest = resolve(__dirname, `${outDir}/sidePanel/index.html`)
        const html = readFileSync(src, 'utf-8')
          .replace(/\.\.\/\.\.\/sidePanel\//g, './')
        writeFileSync(dest, html, 'utf-8')
        // 清理 Vite 保留的 src/ 目录结构
        rmSync(resolve(__dirname, `${outDir}/src`), { recursive: true, force: true })
        // 显式复制 manifest.json，确保 Chrome 插件加载时文件存在且完整
        copyFileSync(
          resolve(__dirname, 'public/manifest.json'),
          resolve(__dirname, `${outDir}/manifest.json`)
        )
      },
    },
  ],
  // Chrome 插件要求使用相对路径
  base: '',
  build: {
    outDir,
    // 禁止构建前清空 dist，避免 Chrome 在清空期间读取 manifest.json 报错
    emptyOutDir: false,
    rollupOptions: {
      input: {
        sidePanel: resolve(__dirname, 'src/sidePanel/index.html'),
        serviceWorker: resolve(__dirname, 'src/background/serviceWorker.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'serviceWorker') {
            return 'background/serviceWorker.js'
          }
          return 'sidePanel/[name].js'
        },
        chunkFileNames: 'sidePanel/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((n) => n.endsWith('.css'))) {
            return 'sidePanel/[name][extname]'
          }
          return 'assets/[name]-[hash][extname]'
        },
      },
    },
  },
})
