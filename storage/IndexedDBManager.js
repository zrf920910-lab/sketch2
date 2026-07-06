/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - IndexedDB 数据库管理模块
 * AI Smart Stick-Figure Copying & Drawing Training System - IndexedDB Manager
 * ============================================================================
 * 负责离线持久化存储用户的练习记录、评分报告、高清绘画作品Blob图片、
 * 关卡统计状态与个性化颜色设置。全面支持 PWA 离线运行模式与恢复现场。
 */

import { SYSTEM_CONFIG } from '../config/constants.js';

export class IndexedDBManager {
  constructor() {
    this.dbName = SYSTEM_CONFIG.DB_NAME;
    this.version = SYSTEM_CONFIG.DB_VERSION;
    this.db = null;
    this.readyPromise = this.init();
  }

  /**
   * 初始化并升级数据库表结构
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = (e) => {
        console.error('[IndexedDB] 数据库打开失败:', e.target.error);
        reject(e.target.error);
      };

      request.onsuccess = (e) => {
        this.db = e.target.result;
        console.log('[IndexedDB] 数据库连接成功:', this.dbName);
        resolve(this.db);
      };

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        console.log('[IndexedDB] 正在升级表结构, 版本:', e.oldVersion, '->', e.newVersion);

        // 1. 练习记录表 (存储时间、时长、评分等元数据)
        if (!db.objectStoreNames.contains('practice_records')) {
          const store = db.createObjectStore('practice_records', { keyPath: 'id', autoIncrement: true });
          store.createIndex('levelId', 'levelId', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // 2. 绘画作品表 (存储画布渲染后的 Blob/DataURL 数据，用于恢复现场与对比拼图)
        if (!db.objectStoreNames.contains('artworks')) {
          const store = db.createObjectStore('artworks', { keyPath: 'levelId' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // 3. 关卡评分与完成度统计表
        if (!db.objectStoreNames.contains('level_scores')) {
          const store = db.createObjectStore('level_scores', { keyPath: 'levelId' });
          store.createIndex('stars', 'stars', { unique: false });
        }

        // 4. 用户系统个性化配置表
        if (!db.objectStoreNames.contains('user_settings')) {
          db.createObjectStore('user_settings', { keyPath: 'key' });
        }

        // 5. 自定义调色板与收藏颜色表
        if (!db.objectStoreNames.contains('custom_colors')) {
          db.createObjectStore('custom_colors', { keyPath: 'hex' });
        }
      };
    });
  }

  /**
   * 确保数据库初始化完毕
   */
  async _ensureDb() {
    if (!this.db) {
      await this.readyPromise;
    }
    return this.db;
  }

  /**
   * 自动重试保存单项配置
   */
  async setSetting(key, value) {
    const db = await this._ensureDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('user_settings', 'readwrite');
      const store = tx.objectStore('user_settings');
      const req = store.put({ key, value, updatedAt: Date.now() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * 获取配置参数
   */
  async getSetting(key, defaultValue = null) {
    const db = await this._ensureDb();
    return new Promise((resolve) => {
      const tx = db.transaction('user_settings', 'readonly');
      const store = tx.objectStore('user_settings');
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result ? req.result.value : defaultValue);
      req.onerror = () => resolve(defaultValue);
    });
  }

  /**
   * 保存用户作品快照（支持恢复现场与历史对比）
   * @param {number} levelId 关卡ID
   * @param {string} dataURL Canvas ImageData 导出的 DataURL string
   * @param {Object} metadata 额外元信息 (画笔步骤数、消耗时间等)
   */
  async saveArtwork(levelId, dataURL, metadata = {}) {
    const db = await this._ensureDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('artworks', 'readwrite');
      const store = tx.objectStore('artworks');
      const record = {
        levelId,
        dataURL,
        metadata,
        updatedAt: Date.now()
      };
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * 读取关卡作品快照
   */
  async getArtwork(levelId) {
    const db = await this._ensureDb();
    return new Promise((resolve) => {
      const tx = db.transaction('artworks', 'readonly');
      const store = tx.objectStore('artworks');
      const req = store.get(levelId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  /**
   * 保存 AI 评分结果与练习历史
   */
  async saveScoreRecord(levelId, scoreResult) {
    const db = await this._ensureDb();
    return new Promise((resolve, reject) => {
      // 1. 保存到评分表
      const tx1 = db.transaction(['level_scores', 'practice_records'], 'readwrite');
      const scoreStore = tx1.objectStore('level_scores');
      scoreStore.put({
        levelId,
        score: scoreResult.totalScore,
        stars: scoreResult.stars,
        breakdown: scoreResult.breakdown,
        suggestions: scoreResult.suggestions,
        updatedAt: Date.now()
      });

      // 2. 添加流水记录到练习日志表
      const historyStore = tx1.objectStore('practice_records');
      historyStore.add({
        levelId,
        score: scoreResult.totalScore,
        stars: scoreResult.stars,
        timeSpent: scoreResult.timeSpent || 0,
        timestamp: Date.now()
      });

      tx1.oncomplete = () => resolve();
      tx1.onerror = () => reject(tx1.error);
    });
  }

  /**
   * 获取所有关卡的最新评分与完成度地图
   */
  async getAllScores() {
    const db = await this._ensureDb();
    return new Promise((resolve) => {
      const tx = db.transaction('level_scores', 'readonly');
      const store = tx.objectStore('level_scores');
      const req = store.getAll();
      req.onsuccess = () => {
        const map = new Map();
        if (req.result) {
          req.result.forEach(item => map.set(item.levelId, item));
        }
        resolve(map);
      };
      req.onerror = () => resolve(new Map());
    });
  }

  /**
   * 清理全部训练缓存与数据库记录
   */
  async clearAllData() {
    const db = await this._ensureDb();
    const stores = ['practice_records', 'artworks', 'level_scores', 'user_settings', 'custom_colors'];
    const tx = db.transaction(stores, 'readwrite');
    stores.forEach(name => tx.objectStore(name).clear());
    return new Promise(resolve => {
      tx.oncomplete = () => {
        console.log('[IndexedDB] 全部数据库表已彻底清空');
        resolve();
      };
    });
  }
}

export const dbManager = new IndexedDBManager();
