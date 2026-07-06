/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 无限撤销与重做历史引擎 (History Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - History Module
 * ============================================================================
 * 基于快照与命令模式 (Snapshot & Command Pattern) 设计。
 * 每次完成运笔或填充时，将绘制层的 ImageData 快照压栈保存，支持无上限的
 * 撤销 (Undo) 与重做 (Redo)；同时设置内存弹性安全释放水线，防止移动端或旧设备内存溢出。
 */

import { SYSTEM_CONFIG, EVENTS } from '../config/constants.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';

export class HistoryManager {
  constructor(layerManager) {
    this.layerManager = layerManager;
    this.undoStack = [];
    this.redoStack = [];
    this.maxSteps = SYSTEM_CONFIG.MAX_HISTORY_STEPS || 50;
    this.isRestoring = false;
  }

  /**
   * 初始化/重置历史栈并记录初始状态
   */
  init() {
    this.undoStack = [];
    this.redoStack = [];
    this.saveSnapshot();
  }

  /**
   * 保存当前主绘制层的快照
   */
  saveSnapshot() {
    if (this.isRestoring) return;

    const drawLayer = this.layerManager.getLayer('drawing');
    if (!drawLayer) return;

    // 获取 ImageData 快照
    const imageData = drawLayer.ctx.getImageData(0, 0, this.layerManager.width, this.layerManager.height);
    
    this.undoStack.push(imageData);
    this.redoStack = []; // 有新操作时清空重做栈

    // 内存安全控制：若超过最大上限，剔除最早的旧快照
    if (this.undoStack.length > this.maxSteps) {
      this.undoStack.shift();
    }

    this._updateState();
  }

  /**
   * 撤销操作 (Undo)
   */
  undo() {
    if (this.undoStack.length <= 1) return false;

    this.isRestoring = true;
    const drawLayer = this.layerManager.getLayer('drawing');
    if (!drawLayer) {
      this.isRestoring = false;
      return false;
    }

    // 弹出当前最新快照移入重做栈
    const currentSnapshot = this.undoStack.pop();
    this.redoStack.push(currentSnapshot);

    // 获取上一个历史快照并恢复到画布
    const prevSnapshot = this.undoStack[this.undoStack.length - 1];
    drawLayer.ctx.putImageData(prevSnapshot, 0, 0);

    this.isRestoring = false;
    this._updateState();
    eventBus.emit(EVENTS.CANVAS_READY, null); // 触发主视图重绘
    return true;
  }

  /**
   * 重做操作 (Redo)
   */
  redo() {
    if (this.redoStack.length === 0) return false;

    this.isRestoring = true;
    const drawLayer = this.layerManager.getLayer('drawing');
    if (!drawLayer) {
      this.isRestoring = false;
      return false;
    }

    const nextSnapshot = this.redoStack.pop();
    this.undoStack.push(nextSnapshot);
    drawLayer.ctx.putImageData(nextSnapshot, 0, 0);

    this.isRestoring = false;
    this._updateState();
    eventBus.emit(EVENTS.CANVAS_READY, null);
    return true;
  }

  /**
   * 获取当前历史快照数量
   */
  getStepCount() {
    return Math.max(0, this.undoStack.length - 1);
  }

  /**
   * 同步更新全局响应式状态
   * @private
   */
  _updateState() {
    state.set('history.canUndo', this.undoStack.length > 1);
    state.set('history.canRedo', this.redoStack.length > 0);
    state.set('history.stepCount', this.getStepCount());
  }

  /**
   * 清空全部历史快照
   */
  clear() {
    this.undoStack = [];
    this.redoStack = [];
    this._updateState();
  }
}
