/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 核心事件总线 (EventBus)
 * AI Smart Stick-Figure Copying & Drawing Training System - EventBus Module
 * ============================================================================
 * 基于发布/订阅模式(Pub/Sub)实现的全局模块间解耦通信中心。
 * 所有UI组件、画布引擎、工具模块、AI评分模块之间严禁直接相互硬依赖或交叉调用，
 * 一律通过 EventBus 派发与侦听事件，保证系统的极高扩展性与方便迁移到 PWA/Electron/APP。
 */

export class EventBus {
  constructor() {
    this.events = new Map();
  }

  /**
   * 订阅事件
   * @param {string} eventName 事件名称
   * @param {Function} callback 回调处理函数
   * @returns {Function} 返回取消订阅的快捷清理函数
   */
  on(eventName, callback) {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, new Set());
    }
    this.events.get(eventName).add(callback);
    
    return () => this.off(eventName, callback);
  }

  /**
   * 一次性订阅事件 (触发一次后自动解除)
   * @param {string} eventName 事件名称
   * @param {Function} callback 回调处理函数
   */
  once(eventName, callback) {
    const wrapper = (...args) => {
      callback(...args);
      this.off(eventName, wrapper);
    };
    this.on(eventName, wrapper);
  }

  /**
   * 取消订阅事件
   * @param {string} eventName 事件名称
   * @param {Function} callback 需要移除的回调函数
   */
  off(eventName, callback) {
    if (!this.events.has(eventName)) return;
    const callbacks = this.events.get(eventName);
    callbacks.delete(callback);
    if (callbacks.size === 0) {
      this.events.delete(eventName);
    }
  }

  /**
   * 触发/广播事件
   * @param {string} eventName 事件名称
   * @param {any} payload 事件数据载荷
   */
  emit(eventName, payload) {
    if (!this.events.has(eventName)) return;
    const callbacks = this.events.get(eventName);
    // 复制一组回调执行，防止在执行过程中修改Set集合产生异常
    for (const callback of Array.from(callbacks)) {
      try {
        callback(payload);
      } catch (error) {
        console.error(`[EventBus Error] 执⾏事件 '${eventName}' 时发生异常:`, error);
      }
    }
  }

  /**
   * 清空指定或所有事件订阅
   * @param {string} [eventName] 可选，若传则清空指定事件；不传则清空全部事件
   */
  clear(eventName) {
    if (eventName) {
      this.events.delete(eventName);
    } else {
      this.events.clear();
    }
  }
}

// 导出全局单例
export const eventBus = new EventBus();
