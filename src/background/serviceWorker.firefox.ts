// chrome.contextMenus 在 Firefox 中可用（menus 权限的兼容别名）

// 插件安装/更新时注册右键菜单
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'openSidePanel',
    title: 'getSQL',
    contexts: ['all'],
  })
})

// 右键菜单点击时打开侧边栏
chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === 'openSidePanel') {
    // Firefox 使用 sidebarAction API
    const br = (globalThis as unknown as { browser: { sidebarAction: { open: () => void } } }).browser
    br.sidebarAction.open()
  }
})
