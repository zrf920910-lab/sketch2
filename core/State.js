/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 全局状态管理中心 (Global State Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - Reactive State Module
 * ============================================================================
 * 集中管理应用的全部响应式状态属性。所有工具参数、关卡配置、画布视口转换、
 * 主题和模式切换参数均在此集中存取，改动后自动通过 EventBus 广播通知全部UI视图更新。
 */

import { eventBus } from './EventBus.js';
import { EVENTS, TOOL_TYPES, DEFAULT_BRUSH_PARAMS, DEFAULT_PALETTE } from '../config/constants.js';

export class StateManager {
  constructor() {
    this.data = {
      // 关卡与练习阶段
      currentLevelId: 1,
      currentStageId: 1,
      currentMode: 'normal', // 'normal' = 正常电子屏幕临摹; 'paper_camera' = 纸张临摹拍照模式
      
      // 绘画与工具参数
      currentTool: DEFAULT_BRUSH_PARAMS.tool,
      brush: { ...DEFAULT_BRUSH_PARAMS },
      
      // 色彩与调色板历史
      palette: [ ...DEFAULT_PALETTE ],
      recentColors: ['#000000', '#FF3B30', '#007AFF', '#34C759', '#FF9500'],
      favoriteColors: ['#000000', '#FFFFFF', '#FF3B30', '#007AFF'],
      
      // 示例图区域控制属性
      example: {
        zoom: 1.0,
        panX: 0,
        panY: 0,
        opacity: 1.0,
        showGrid: true,        // 辅助网格
        showRefLines: true,    // 辅助参考中心线
        showPropLines: false,  // 黄金分割比例线
        mirrorX: false,        // 左右水平翻转镜像
        rotation: 0            // 旋转角度 (预留)
      },
      
      // 用户绘图区域视口控制属性
      canvas: {
        zoom: 1.0,
        panX: 0,
        panY: 0,
        rotation: 0            // 画布旋转角度 (预留)
      },
      
      // 撤销/重做历史状态指针
      history: {
        canUndo: false,
        canRedo: false,
        stepCount: 0
      },
      
      // 用户关卡记录
      favorites: new Set([1, 10, 20, 30]), // 默认收藏的几个关卡
      recentLevels: [1],
      completedLevels: new Map(), // levelId -> { score, stars, date, breakdown }
      
      // 界面交互风格
      theme: 'dark', // 'dark' | 'light'
      isSidebarOpen: true,
      isScoringModalOpen: false,
      isCameraModalOpen: false
    };
  }

  /**
   * 获取状态项
   * @param {string} key 参数名称，支持点路径读取例如 'brush.size'
   */
  get(key) {
    if (key.includes('.')) {
      const parts = key.split('.');
      let val = this.data;
      for (const p of parts) {
        if (val === undefined || val === null) return undefined;
        val = val[p];
      }
      return val;
    }
    return this.data[key];
  }

  /**
   * 设置状态并自动派发对应事件
   * @param {string} key 参数名称
   * @param {any} value 设置的值
   * @param {boolean} [silent=false] 是否静默修改不派发事件
   */
  set(key, value, silent = false) {
    if (key.includes('.')) {
      const parts = key.split('.');
      const last = parts.pop();
      let obj = this.data;
      for (const p of parts) {
        if (!obj[p]) obj[p] = {};
        obj = obj[p];
      }
      obj[last] = value;
    } else {
      this.data[key] = value;
    }

    if (!silent) {
      eventBus.emit(EVENTS.STATE_CHANGE, { key, value });
      this._dispatchSpecificEvent(key, value);
    }
  }

  /**
   * 针对特定重要状态，额外派发精细化业务事件
   * @private
   */
  _dispatchSpecificEvent(key, value) {
    if (key === 'currentTool' || key.startsWith('brush.')) {
      eventBus.emit(EVENTS.TOOL_CHANGE, { tool: this.data.currentTool, brush: this.data.brush });
      if (key === 'brush.color') {
        eventBus.emit(EVENTS.COLOR_CHANGE, { color: value });
        this.addRecentColor(value);
      }
    } else if (key === 'theme') {
      eventBus.emit(EVENTS.THEME_CHANGE, { theme: value });
    } else if (key === 'currentMode') {
      eventBus.emit(EVENTS.MODE_CHANGE, { mode: value });
    } else if (key === 'currentLevelId') {
      this.addRecentLevel(value);
      eventBus.emit(EVENTS.LEVEL_SELECT, { levelId: value });
    } else if (key.startsWith('example.')) {
      eventBus.emit(EVENTS.GRID_TOGGLE, this.data.example);
    } else if (key.startsWith('history.')) {
      eventBus.emit(EVENTS.HISTORY_CHANGE, this.data.history);
    }
  }

  /**
   * 将使用过的颜色添加至最近历史
   */
  addRecentColor(hex) {
    const list = this.data.recentColors.filter(c => c.toLowerCase() !== hex.toLowerCase());
    list.unshift(hex);
    if (list.length > 10) list.pop();
    this.data.recentColors = list;
  }

  /**
   * 记录最近练习的关卡
   */
  addRecentLevel(levelId) {
    const list = this.data.recentLevels.filter(id => id !== levelId);
    list.unshift(levelId);
    if (list.length > 8) list.pop();
    this.data.recentLevels = list;
  }

  /**
   * 切换关卡收藏状态
   */
  toggleFavoriteLevel(levelId) {
    if (this.data.favorites.has(levelId)) {
      this.data.favorites.delete(levelId);
    } else {
      this.data.favorites.add(levelId);
    }
    eventBus.emit(EVENTS.LEVEL_FAVORITE_TOGGLE, { levelId, isFav: this.data.favorites.has(levelId) });
  }

  /**
   * 保存关卡完成与评分状态
   */
  completeLevel(levelId, result) {
    this.data.completedLevels.set(levelId, {
      ...result,
      timestamp: Date.now()
    });
    eventBus.emit(EVENTS.LEVEL_COMPLETE, { levelId, result });
  }
}

export const state = new StateManager();
