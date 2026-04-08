/*
 * @Author: srcheng4 srcheng4@iflytek.com
 * @Date: 2026-04-08 09:38:56
 * @LastEditors: srcheng4 srcheng4@iflytek.com
 * @LastEditTime: 2026-04-08 09:40:29
 * @FilePath: \getSQL\src\background\serviceWorker.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// 注册侧边栏
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error: Error) => {
    // 侧边栏设置失败时的降级处理
    void error
  })
