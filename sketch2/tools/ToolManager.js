/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 绘图工具管理器主干 (Tool Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - ToolManager
 * ============================================================================
 * 负责统一管理和注册所有画笔工具与操作算法组件。
 * 根据全局 State 当前所选的 tool 类型，路由分发交互动作点集 (Pt)
 * 至对应的具体画笔工具实例。支持工具参数热更新与动态扩展新算法画笔。
 */

import { TOOL_TYPES, EVENTS } from '../config/constants.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';

export class ToolManager {
  constructor() {
    this.tools = new Map();
    this.activeTool = null;

    eventBus.on(EVENTS.TOOL_CHANGE, ({ tool }) => {
      this.switchTool(tool);
    });
  }

  /**
   * 注册绘图工具实例
   * @param {string} toolType 工具类型常量 ID
   * @param {Object} toolInstance 工具具体处理逻辑类实例
   */
  register(toolType, toolInstance) {
    this.tools.set(toolType, toolInstance);
    if (!this.activeTool && toolType === state.get('currentTool')) {
      this.activeTool = toolInstance;
    }
  }

  /**
   * 切换激活的工具
   */
  switchTool(toolType) {
    const nextTool = this.tools.get(toolType);
    if (nextTool) {
      if (this.activeTool && typeof this.activeTool.onDeactivate === 'function') {
        this.activeTool.onDeactivate();
      }
      this.activeTool = nextTool;
      if (typeof this.activeTool.onActivate === 'function') {
        this.activeTool.onActivate();
      }
    }
  }

  /**
   * 路由 PointerDown 事件到激活工具
   */
  onPointerDown(pt, e, ctx, layerManager) {
    if (this.activeTool && typeof this.activeTool.onPointerDown === 'function') {
      const brushParams = state.get('brush');
      this.activeTool.onPointerDown(pt, e, ctx, brushParams, layerManager);
    }
  }

  /**
   * 路由 PointerMove 事件到激活工具
   */
  onPointerMove(pt, e, ctx, layerManager) {
    if (this.activeTool && typeof this.activeTool.onPointerMove === 'function') {
      const brushParams = state.get('brush');
      this.activeTool.onPointerMove(pt, e, ctx, brushParams, layerManager);
    }
  }

  /**
   * 路由 PointerUp 事件到激活工具
   */
  onPointerUp(pt, e, ctx, layerManager) {
    if (this.activeTool && typeof this.activeTool.onPointerUp === 'function') {
      const brushParams = state.get('brush');
      this.activeTool.onPointerUp(pt, e, ctx, brushParams, layerManager);
    }
  }
}
