/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 核心主系统协调引擎 (App Main Engine)
 * AI Smart Stick-Figure Copying & Drawing Training System - App Module
 * ============================================================================
 * 作为系统的总枢纽入口，负责组装所有底层模块：
 * 1. 挂载并注册 15 种专业绘画工具至 ToolManager。
 * 2. 实例化并组装双向 CanvasEngine、ScoringEngine、CameraManager 与 UIController。
 * 3. 启动并同步 IndexedDB 与 LocalStorage 离线数据状态。
 * 4. 注册 PWA Service Worker 并派发系统启动成功通知。
 */

import { SYSTEM_CONFIG, TOOL_TYPES, EVENTS } from '../config/constants.js';
import { state } from './State.js';
import { eventBus } from './EventBus.js';
import { dbManager } from '../storage/IndexedDBManager.js';
import { localStore } from '../storage/LocalStorageManager.js';
import { CanvasEngine } from '../canvas/CanvasEngine.js';
import { ToolManager } from '../tools/ToolManager.js';
import { PencilTool, PenTool, MarkerTool, BrushTool, WatercolorTool, AirbrushTool, EraserTool } from '../tools/FreehandTools.js';
import { LineTool, RectangleTool, CircleTool, PolygonTool, BezierCurveTool, PenPathTool } from '../tools/ShapeTools.js';
import { FillTool } from '../tools/FillTool.js';
import { ColorPickerTool } from '../tools/ColorPickerTool.js';
import { ScoringEngine } from '../scoring/ScoringEngine.js';
import { CameraManager } from '../camera/CameraManager.js';
import { UIController } from '../ui/UIController.js';
import { showToast, $ } from '../utils/dom.js';

export class AppEngine {
  constructor() {
    this.toolManager = null;
    this.canvasEngine = null;
    this.scoringEngine = null;
    this.cameraManager = null;
    this.uiController = null;
  }

  /**
   * 启动整个应用程序
   */
  async bootstrap() {
    console.log(`%c [${SYSTEM_CONFIG.APP_NAME}] v${SYSTEM_CONFIG.APP_VERSION} 正在启动... `, 'background: #007AFF; color: #FFF; font-size: 14px; font-weight: bold; border-radius: 4px;');
    
    try {
      // 1. 等待 IndexedDB 数据库连接就绪
      await dbManager.init();
      await this.loadOfflineScores();

      // 2. 初始化工具管理器与注册15大工具
      this.toolManager = new ToolManager();
      this.registerAllTools();

      // 3. 挂载画布引擎 (左侧示例 canvas, 右侧绘图 canvas)
      const exCanvasEl = $('#example-canvas');
      const drawCanvasEl = $('#drawing-canvas');
      if (!exCanvasEl || !drawCanvasEl) {
        throw new Error('未在 DOM 中找到主画布容器元素');
      }
      this.canvasEngine = new CanvasEngine(exCanvasEl, drawCanvasEl, this.toolManager);

      // 4. 初始化 AI 评分系统与硬件摄像头系统
      this.scoringEngine = new ScoringEngine(this.canvasEngine);
      this.cameraManager = new CameraManager(this.canvasEngine, this.scoringEngine);

      // 5. 初始化 UI 视图与交互控制器
      this.uiController = new UIController(this.canvasEngine, this.scoringEngine, this.cameraManager);
      this.uiController.init();

      // 6. 加载默认第一关或者上次记忆的关卡
      const lastLevelId = localStore.get('last_level_id', 1);
      state.set('currentLevelId', lastLevelId);
      state.set('practiceStartTime', Date.now());

      // 7. 注册 PWA Service Worker
      this.registerServiceWorker();

      // 8. 移除初始页面加载动画，呈现 UI
      const loader = $('#app-loading-screen');
      if (loader) {
        loader.classList.add('fade-out');
        setTimeout(() => loader.style.display = 'none', 500);
      }

      showToast('🎉 AI智能简笔画临摹训练系统就绪！欢迎开启绘画练习', 'success', 3000);
      eventBus.emit(EVENTS.CANVAS_READY, { status: 'ready' });

    } catch (err) {
      console.error('[AppEngine] 系统启动遇到致命错误:', err);
      showToast('系统启动异常，请刷新页面重试', 'error', 5000);
    }
  }

  /**
   * 注册 15 种全能画笔与操作算法工具
   */
  registerAllTools() {
    this.toolManager.register(TOOL_TYPES.PENCIL, new PencilTool());
    this.toolManager.register(TOOL_TYPES.PEN, new PenTool());
    this.toolManager.register(TOOL_TYPES.MARKER, new MarkerTool());
    this.toolManager.register(TOOL_TYPES.BRUSH, new BrushTool());
    this.toolManager.register(TOOL_TYPES.WATERCOLOR, new WatercolorTool());
    this.toolManager.register(TOOL_TYPES.AIRBRUSH, new AirbrushTool());
    this.toolManager.register(TOOL_TYPES.ERASER, new EraserTool());
    this.toolManager.register(TOOL_TYPES.LINE, new LineTool());
    this.toolManager.register(TOOL_TYPES.RECTANGLE, new RectangleTool());
    this.toolManager.register(TOOL_TYPES.CIRCLE, new CircleTool());
    this.toolManager.register(TOOL_TYPES.POLYGON, new PolygonTool(5)); // 默认5边形
    this.toolManager.register(TOOL_TYPES.BEZIER, new BezierCurveTool());
    this.toolManager.register(TOOL_TYPES.PEN_PATH, new PenPathTool());
    this.toolManager.register(TOOL_TYPES.FILL, new FillTool());
    this.toolManager.register(TOOL_TYPES.COLOR_PICKER, new ColorPickerTool());

    // 绑定默认工具
    this.toolManager.switchTool(state.get('currentTool') || TOOL_TYPES.PEN);
  }

  /**
   * 从 IndexedDB 同步历史完成关卡的评分记录
   */
  async loadOfflineScores() {
    const scoresMap = await dbManager.getAllScores();
    if (scoresMap && scoresMap.size > 0) {
      state.set('completedLevels', scoresMap, true);
    }
  }

  /**
   * 注册 PWA Service Worker
   */
  registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./pwa/sw.js').then(reg => {
          console.log('[PWA] Service Worker 成功注册在作用域:', reg.scope);
        }).catch(err => {
          console.warn('[PWA] Service Worker 注册被拒绝 (可能为文件系统环境):', err);
        });
      });
    }
  }
}

// 导出系统主引擎单例
export const app = new AppEngine();
