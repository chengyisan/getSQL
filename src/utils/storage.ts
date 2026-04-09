import type { HistoryItem } from '../types'

const HISTORY_KEY = 'sql_history'
const HISTORY_ENABLED_KEY = 'history_enabled'
const MAX_HISTORY = 10

/** 判断是否在 Chrome 扩展环境中 */
const isChromeExtension = (): boolean =>
  typeof chrome !== 'undefined' && !!chrome.storage?.local

/** 从存储中读取 JSON 值 */
const getStorageValue = <T>(key: string, defaultValue: T): Promise<T> => {
  if (isChromeExtension()) {
    return new Promise((resolve) => {
      chrome.storage.local.get(key, (result) => {
        resolve((result[key] as T | undefined) ?? defaultValue)
      })
    })
  }
  const raw = localStorage.getItem(key)
  return Promise.resolve(raw ? JSON.parse(raw) as T : defaultValue)
}

/** 将 JSON 值写入存储 */
const setStorageValue = <T>(key: string, value: T): Promise<void> => {
  if (isChromeExtension()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, resolve)
    })
  }
  localStorage.setItem(key, JSON.stringify(value))
  return Promise.resolve()
}

/** 获取历史记录开关状态 */
export const getHistoryEnabled = (): Promise<boolean> =>
  getStorageValue<boolean>(HISTORY_ENABLED_KEY, true)

/** 保存历史记录开关状态 */
export const setHistoryEnabled = (enabled: boolean): Promise<void> =>
  setStorageValue(HISTORY_ENABLED_KEY, enabled)

/** 获取全部历史记录（按时间降序） */
export const getHistoryList = async (): Promise<HistoryItem[]> => {
  const list = await getStorageValue<HistoryItem[]>(HISTORY_KEY, [])
  return list.sort((a, b) => b.createdAt - a.createdAt)
}

/** 保存一条历史记录，自动裁剪到最近 MAX_HISTORY 条 */
export const saveHistoryItem = async (item: HistoryItem): Promise<void> => {
  const list = await getStorageValue<HistoryItem[]>(HISTORY_KEY, [])
  list.unshift(item)

  // 超出上限则删除最旧的
  if (list.length > MAX_HISTORY) {
    list.length = MAX_HISTORY
  }

  await setStorageValue(HISTORY_KEY, list)
}

/** 删除单条历史记录 */
export const removeHistoryItem = async (id: string): Promise<void> => {
  const list = await getStorageValue<HistoryItem[]>(HISTORY_KEY, [])
  const filtered = list.filter((item) => item.id !== id)
  await setStorageValue(HISTORY_KEY, filtered)
}

/** 清空所有历史记录 */
export const clearHistory = async (): Promise<void> => {
  await setStorageValue(HISTORY_KEY, [])
}
