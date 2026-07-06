/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - LocalStorage 同步偏好管理模块
 * AI Smart Stick-Figure Copying & Drawing Training System - LocalStorage Manager
 * ============================================================================
 * 为 UI 界面主题配置、侧边栏折叠状态、网格开启状态、最近使用的工具等
 * 提供极速、同步的键值对存取与异常捕获。配合 IndexedDB 形成双重离线缓存体系。
 */

import { SYSTEM_CONFIG } from '../config/constants.js';

export class LocalStorageManager {
  constructor() {
    this.prefix = SYSTEM_CONFIG.STORAGE_PREFIX;
  }

  /**
   * 写入缓存项
   * @param {string} key 键名
   * @param {any} value 需要存储的数据（支持复杂结构对象）
   */
  set(key, value) {
    try {
      const fullKey = `${this.prefix}${key}`;
      const serialized = JSON.stringify(value);
      localStorage.setItem(fullKey, serialized);
    } catch (e) {
      console.warn(`[LocalStorage] 存储数据失败 (可能超出了本地容量配额): ${key}`, e);
    }
  }

  /**
   * 读取缓存项
   * @param {string} key 键名
   * @param {any} [defaultValue=null] 默认值
   */
  get(key, defaultValue = null) {
    try {
      const fullKey = `${this.prefix}${key}`;
      const item = localStorage.getItem(fullKey);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (e) {
      console.warn(`[LocalStorage] 读取解析数据失败: ${key}`, e);
      return defaultValue;
    }
  }

  /**
   * 删除缓存项
   * @param {string} key 键名
   */
  remove(key) {
    try {
      const fullKey = `${this.prefix}${key}`;
      localStorage.removeItem(fullKey);
    } catch (e) {
      console.warn(`[LocalStorage] 删除数据失败: ${key}`, e);
    }
  }

  /**
   * 清除本项目的所有本地缓存前缀数据
   */
  clearAll() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
      console.log(`[LocalStorage] 成功清除了 ${keysToRemove.length} 项系统缓存`);
    } catch (e) {
      console.warn('[LocalStorage] 清空系统缓存异常', e);
    }
  }
}

export const localStore = new LocalStorageManager();
