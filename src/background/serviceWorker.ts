/*
 * @Author: srcheng4 srcheng4@iflytek.com
 * @Date: 2026-04-08 09:38:56
 * @LastEditors: srcheng4 srcheng4@iflytek.com
 * @LastEditTime: 2026-04-08 15:56:57
 * @FilePath: \getSQL\src\background\serviceWorker.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// 判断是否为 Chrome 环境（含 Edge 等 Chromium 内核浏览器）
const isChromium = typeof chrome !== 'undefined' && !!chrome.sidePanel

if (isChromium) {
  // Chrome: 点击工具栏图标时自动打开侧边栏
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error: Error) => {
      void error
    })
}

// 插件安装/更新时注册右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'openSidePanel',
    title: 'getSQL',
    contexts: ['all'],
  })
})

// 右键菜单点击时打开侧边栏
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'openSidePanel' && tab?.windowId !== undefined) {
    if (isChromium) {
      chrome.sidePanel.open({ windowId: tab.windowId }).catch((error: Error) => {
        void error
      })
    } else {
      // Firefox: 通过 sidebarAction 打开侧边栏
      const br = (globalThis as { browser?: { sidebarAction?: { open: () => void } } }).browser
      br?.sidebarAction?.open()
    }
  }
})
