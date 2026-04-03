// 注册侧边栏
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error: Error) => {
    // 侧边栏设置失败时的降级处理
    void error
  })
