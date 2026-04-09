/*
 * @Author: srcheng4 srcheng4@iflytek.com
 * @Date: 2026-04-08 13:59:07
 * @LastEditors: srcheng4 srcheng4@iflytek.com
 * @LastEditTime: 2026-04-09 14:00:08
 * @FilePath: \getSQL\vite.config.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { resolve } from 'path'
import { readFileSync, writeFileSync, rmSync, existsSync, copyFileSync, unlinkSync } from 'fs'

const targetBrowser = process.env.TARGET_BROWSER ?? 'chrome'
const outDir = process.env.CUSTOM_OUT_DIR || `dist/${targetBrowser}`

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
    {
      // Vite 对 HTML 入口的处理在 Rollup 之外，generateBundle 无法拦截，
      // 因此在 closeBundle 阶段读取 HTML、修正资源引用路径后写入正确位置，并清理残留的 src/ 目录
      name: 'moveSidePanelHtml',
      writeBundle() {
        const src = resolve(__dirname, `${outDir}/src/sidePanel/index.html`)
        const dest = resolve(__dirname, `${outDir}/sidePanel/index.html`)
        const html = readFileSync(src, 'utf-8')
          .replace(/\.\.\/\.\.\/sidePanel\//g, './')
        writeFileSync(dest, html, 'utf-8')
        // 清理 Vite 保留的 src/ 目录结构
        rmSync(resolve(__dirname, `${outDir}/src`), { recursive: true, force: true })

        // 将对应浏览器的 manifest 重命名为 manifest.json，删除多余的 manifest 文件
        // safe-build.cjs 也有此逻辑，重复执行不影响结果
        const browserManifest = resolve(__dirname, `${outDir}/manifest.${targetBrowser}.json`)
        if (existsSync(browserManifest)) {
          copyFileSync(browserManifest, resolve(__dirname, `${outDir}/manifest.json`))
          for (const extra of ['manifest.chrome.json', 'manifest.firefox.json']) {
            const extraPath = resolve(__dirname, `${outDir}/${extra}`)
            if (existsSync(extraPath)) unlinkSync(extraPath)
          }
        }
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
        serviceWorker: resolve(__dirname, `src/background/serviceWorker.${targetBrowser === 'firefox' ? 'firefox' : 'chrome'}.ts`),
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
