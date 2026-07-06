/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 画布引擎核心主控 (Canvas Engine)
 * AI Smart Stick-Figure Copying & Drawing Training System - CanvasEngine
 * ============================================================================
 * 全局画布驱动引擎。同时初始化并维护左右两大渲染系统：
 * 1. 左侧示例引擎 (Example Canvas Engine): 负责矢量图绘制、网格标尺、翻转镜像与缩放拖拽。
 * 2. 右侧绘图引擎 (Drawing Canvas Engine): 绑定 Pointer/Touch 统一事件流，驱动多图层与历史快照，
 *    路由操作至指定的活跃绘图工具，支持 60FPS 双缓冲 OffscreenCanvas 高渲染性能。
 */

import { SYSTEM_CONFIG, EVENTS } from '../config/constants.js';
import { LayerManager } from './LayerManager.js';
import { HistoryManager } from './HistoryManager.js';
import { ViewportController } from './ViewportController.js';
import { eventBus } from '../core/EventBus.js';
import { state } from '../core/State.js';
import { LEVELS } from '../config/levels.js';

export class CanvasEngine {
  constructor(exampleCanvasEl, drawingCanvasEl, toolManager) {
    this.exampleEl = exampleCanvasEl;
    this.drawingEl = drawingCanvasEl;
    this.toolManager = toolManager;

    this.width = SYSTEM_CONFIG.DEFAULT_CANVAS_WIDTH;
    this.height = SYSTEM_CONFIG.DEFAULT_CANVAS_HEIGHT;

    // 1. 示例区子系统
    this.exampleCtx = this.exampleEl.getContext('2d');
    this.exampleViewport = new ViewportController(this.width, this.height);
    this.exampleOffscreen = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(this.width, this.height) : null;

    // 2. 绘图区子系统
    this.drawingCtx = this.drawingEl.getContext('2d', { desynchronized: true });
    this.drawingViewport = new ViewportController(this.width, this.height);
    this.layerManager = new LayerManager(this.width, this.height);
    this.historyManager = new HistoryManager(this.layerManager);

    // 交互操作状态标识
    this.isDrawing = false;
    this.isPanning = false;
    this.panStartPoint = { x: 0, y: 0 };
    this.activePointerId = null;

    this.init();
  }

  /**
   * 初始化引擎与交互事件监听
   */
  init() {
    this.setupRetinaScaling();
    this.bindEvents();
    this.historyManager.init();
    this.render();

    // 订阅事件总线
    eventBus.on(EVENTS.LEVEL_SELECT, ({ levelId }) => {
      this.loadLevelExample(levelId);
      this.clearDrawingCanvas();
    });

    eventBus.on(EVENTS.GRID_TOGGLE, () => {
      this.renderExample();
      this.renderDrawing();
    });

    eventBus.on(EVENTS.THEME_CHANGE, () => {
      this.renderExample();
      this.renderDrawing();
    });
  }

  /**
   * 处理 Retina 高分屏缩放渲染
   */
  setupRetinaScaling() {
    const dpr = window.devicePixelRatio || 1;
    [this.exampleEl, this.drawingEl].forEach(canvas => {
      if (!canvas) return;
      canvas.width = this.width * dpr;
      canvas.height = this.height * dpr;
      canvas.style.width = `${canvas.clientWidth || 400}px`;
      canvas.style.height = `${canvas.clientHeight || 400}px`;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
    });
  }

  /**
   * 加载并绘制左侧关卡示例图
   */
  loadLevelExample(levelId) {
    const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    const offCtx = this.exampleOffscreen ? this.exampleOffscreen.getContext('2d') : document.createElement('canvas').getContext('2d');
    if (!this.exampleOffscreen) { offCtx.canvas.width = this.width; offCtx.canvas.height = this.height; }
    
    offCtx.clearRect(0, 0, this.width, this.height);
    
    // 执行关卡独立的矢量渲染指令
    if (level && typeof level.render === 'function') {
      offCtx.save();
      level.render(offCtx, this.width, this.height);
      offCtx.restore();
    }

    // 更新参考底图层 (如果用户开启了透写水印层)
    const refLayer = this.layerManager.getLayer('reference');
    if (refLayer) {
      refLayer.ctx.clearRect(0, 0, this.width, this.height);
      refLayer.ctx.drawImage(offCtx.canvas || this.exampleOffscreen, 0, 0);
    }

    this.renderExample();
  }

  /**
   * 渲染左侧示例区域
   */
  renderExample() {
    if (!this.exampleCtx) return;
    const ctx = this.exampleCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();
    this.exampleViewport.applyTransform(ctx);

    // 1. 绘制网格线与参考线
    const isDark = state.get('theme') === 'dark';
    const exState = state.get('example');
    this.exampleViewport.renderGridAndGuidelines(ctx, {
      showGrid: exState.showGrid,
      showRefLines: exState.showRefLines,
      showPropLines: exState.showPropLines,
      gridSize: 40,
      isDarkTheme: isDark
    });

    // 2. 绘制示例矢量图作品
    if (this.exampleOffscreen) {
      ctx.globalAlpha = exState.opacity;
      ctx.drawImage(this.exampleOffscreen, 0, 0);
    }

    ctx.restore();
  }

  /**
   * 渲染右侧绘图合成区域
   */
  renderDrawing() {
    if (!this.drawingCtx) return;
    const ctx = this.drawingCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();
    this.drawingViewport.applyTransform(ctx);

    // 1. 绘制底面网格
    const isDark = state.get('theme') === 'dark';
    this.drawingViewport.renderGridAndGuidelines(ctx, {
      showGrid: state.get('example.showGrid'),
      showRefLines: state.get('example.showRefLines'),
      gridSize: 40,
      isDarkTheme: isDark
    });

    // 2. 将图层系统的画面合成输出
    this.layerManager.renderTo(ctx);

    // 3. 绘制正在实操中的工具交互预览（如直线、矩形、吸管提示圈等）
    if (this.toolManager.activeTool && typeof this.toolManager.activeTool.renderPreview === 'function') {
      this.toolManager.activeTool.renderPreview(ctx, this.drawingViewport);
    }

    ctx.restore();
  }

  /**
   * 主循环触发渲染
   */
  render() {
    this.renderExample();
    this.renderDrawing();
  }

  /**
   * 清空主画板绘制内容
   */
  clearDrawingCanvas() {
    this.layerManager.clearLayer('drawing');
    this.layerManager.clearLayer('annotation');
    this.historyManager.init();
    this.renderDrawing();
  }

  /**
   * 绑定原生 Pointer 与 Touch 双重交互事件
   */
  bindEvents() {
    const el = this.drawingEl;
    if (!el) return;

    // 滚轮缩放与平移 (Mouse Wheel / Trackpad)
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        // 缩放
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        const rect = el.getBoundingClientRect();
        const pt = this.drawingViewport.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
        this.drawingViewport.zoomBy(delta, pt.x, pt.y);
      } else {
        // 平移
        this.drawingViewport.panBy(-e.deltaX, -e.deltaY);
      }
      this.renderDrawing();
    }, { passive: false });

    // PointerDown 事件
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      this.activePointerId = e.pointerId;

      // 检查空格键按住或鼠标中键拖拽
      if (e.button === 1 || e.spaceKey || e.altKey || state.get('currentTool') === 'pan') {
        this.isPanning = true;
        this.panStartPoint = { x: e.clientX, y: e.clientY };
        el.style.cursor = 'grabbing';
        return;
      }

      this.isDrawing = true;
      const rect = el.getBoundingClientRect();
      const pt = this.drawingViewport.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      
      const drawLayer = this.layerManager.getActiveLayer();
      if (this.toolManager && drawLayer) {
        this.toolManager.onPointerDown(pt, e, drawLayer.ctx, this.layerManager);
      }
      this.renderDrawing();
    });

    // PointerMove 事件
    el.addEventListener('pointermove', (e) => {
      if (this.isPanning) {
        const dx = e.clientX - this.panStartPoint.x;
        const dy = e.clientY - this.panStartPoint.y;
        this.drawingViewport.panBy(dx, dy);
        this.panStartPoint = { x: e.clientX, y: e.clientY };
        this.renderDrawing();
        return;
      }

      if (!this.isDrawing) return;

      const rect = el.getBoundingClientRect();
      const pt = this.drawingViewport.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      
      const drawLayer = this.layerManager.getActiveLayer();
      if (this.toolManager && drawLayer) {
        this.toolManager.onPointerMove(pt, e, drawLayer.ctx, this.layerManager);
      }
      this.renderDrawing();
    });

    // PointerUp / Cancel 事件
    const onEnd = (e) => {
      if (this.isPanning) {
        this.isPanning = false;
        el.style.cursor = 'crosshair';
        return;
      }

      if (!this.isDrawing) return;
      this.isDrawing = false;
      try { el.releasePointerCapture(e.pointerId); } catch(err) {}

      const rect = el.getBoundingClientRect();
      const pt = this.drawingViewport.screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      
      const drawLayer = this.layerManager.getActiveLayer();
      if (this.toolManager && drawLayer) {
        this.toolManager.onPointerUp(pt, e, drawLayer.ctx, this.layerManager);
      }
      
      // 保存历史快照
      this.historyManager.saveSnapshot();
      this.renderDrawing();
      eventBus.emit(EVENTS.DRAW_END, { levelId: state.get('currentLevelId') });
    };

    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
  }
}
