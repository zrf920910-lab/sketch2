/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 顶栏与主操作工具栏控制器 (Toolbar Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Toolbar Module
 * ============================================================================
 * 负责主区域顶部工具条的所有交互绑定与反馈响应：
 * 1. 15种画笔与几何形状操作工具的点击高亮与状态切换。
 * 2. 画笔参数实时滑块调控：粗细(Size)、不透明度(Opacity)、平滑度(Smoothness)与流量(Flow)。
 * 3. 撤销(Undo)、重做(Redo)、清空画板以及全屏画布缩放与手势操作按钮。
 * 4. 核心模式切换器：“正常电子屏幕临摹模式”与“纸张临摹拍照模式(Paper Copying Mode)”。
 * 5. 立即发起 AI 智能评分测评按钮。
 */

import { TOOL_TYPES, EVENTS } from '../config/constants.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';
import { $, $$, showToast } from '../utils/dom.js';

export class ToolbarController {
  constructor(canvasEngine, scoringEngine, cameraManager) {
    this.canvasEngine = canvasEngine;
    this.scoringEngine = scoringEngine;
    this.cameraManager = cameraManager;
    this.init();
  }

  init() {
    this.bindToolButtons();
    this.bindBrushSliders();
    this.bindHistoryAndActions();
    this.bindModeSwitch();

    // 监听工具改变，更新 UI 按钮选中状态
    eventBus.on(EVENTS.TOOL_CHANGE, ({ tool }) => {
      this.highlightActiveTool(tool);
    });

    // 监听历史改变，更新撤销/重做按钮可用态
    eventBus.on(EVENTS.HISTORY_CHANGE, (history) => {
      const btnUndo = $('#btn-undo');
      const btnRedo = $('#btn-redo');
      if (btnUndo) btnUndo.disabled = !history.canUndo;
      if (btnRedo) btnRedo.disabled = !history.canRedo;
    });
  }

  /**
   * 绑定 15 种绘画工具切换按钮
   */
  bindToolButtons() {
    $$('.tool-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const toolType = btn.dataset.tool;
        if (toolType) {
          state.set('currentTool', toolType);
          showToast(`切换工具至: ${btn.title || btn.innerText}`, 'info', 1000);
        }
      });
    });
  }

  /**
   * 高亮当前正在使用的工具图标
   */
  highlightActiveTool(toolType) {
    $$('.tool-item-btn').forEach(btn => {
      if (btn.dataset.tool === toolType) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  /**
   * 绑定画笔属性参数调节滑块 (粗细、透明度、平滑度等)
   */
  bindBrushSliders() {
    // 1. 粗细 (Size)
    const sliderSize = $('#brush-size-slider');
    const valSize = $('#brush-size-val');
    if (sliderSize) {
      sliderSize.value = state.get('brush.size') || 4;
      sliderSize.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.set('brush.size', val, true);
        if (valSize) valSize.textContent = `${val}px`;
      });
    }

    // 2. 不透明度 (Opacity)
    const sliderOp = $('#brush-opacity-slider');
    const valOp = $('#brush-opacity-val');
    if (sliderOp) {
      sliderOp.value = Math.round((state.get('brush.opacity') || 1) * 100);
      sliderOp.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) / 100;
        state.set('brush.opacity', val, true);
        if (valOp) valOp.textContent = `${e.target.value}%`;
      });
    }

    // 3. 轨迹防抖平滑度 (Smoothness)
    const sliderSm = $('#brush-smooth-slider');
    const valSm = $('#brush-smooth-val');
    if (sliderSm) {
      sliderSm.value = Math.round((state.get('brush.smoothness') || 0.6) * 100);
      sliderSm.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) / 100;
        state.set('brush.smoothness', val, true);
        if (valSm) valSm.textContent = `${e.target.value}%`;
      });
    }

    // 4. 桶填充容差 (Fill Tolerance)
    const sliderTol = $('#fill-tolerance-slider');
    const valTol = $('#fill-tolerance-val');
    if (sliderTol) {
      sliderTol.value = state.get('brush.fillTolerance') || 30;
      sliderTol.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        state.set('brush.fillTolerance', val, true);
        if (valTol) valTol.textContent = `${val}`;
      });
    }
  }

  /**
   * 绑定撤销、重做、清空画布、AI评分与抓手拖动操作
   */
  bindHistoryAndActions() {
    // 撤销 Undo
    const btnUndo = $('#btn-undo');
    if (btnUndo) {
      btnUndo.disabled = true;
      btnUndo.addEventListener('click', () => {
        const success = this.canvasEngine.historyManager.undo();
        if (success) showToast('已撤销上一步绘制', 'info', 800);
      });
    }

    // 重做 Redo
    const btnRedo = $('#btn-redo');
    if (btnRedo) {
      btnRedo.disabled = true;
      btnRedo.addEventListener('click', () => {
        const success = this.canvasEngine.historyManager.redo();
        if (success) showToast('已重做恢复步骤', 'info', 800);
      });
    }

    // 清空主画布 Clear
    const btnClear = $('#btn-clear-canvas');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (confirm('确定要清空当前的全部练习绘制吗？此操作无法恢复哦！')) {
          this.canvasEngine.clearDrawingCanvas();
          showToast('画板已干净清空', 'info', 1200);
        }
      });
    }

    // 立即进行 AI 智能评分
    const btnScore = $('#btn-trigger-score');
    if (btnScore) {
      btnScore.addEventListener('click', () => {
        eventBus.emit(EVENTS.SCORE_START, null);
      });
    }

    // 绘图视口复位
    const btnZoomReset = $('#draw-btn-reset-zoom');
    if (btnZoomReset) {
      btnZoomReset.addEventListener('click', () => {
        this.canvasEngine.drawingViewport.reset();
        this.canvasEngine.renderDrawing();
        showToast('绘图画布视口已复位中点与原始尺寸', 'info', 1200);
      });
    }
  }

  /**
   * 绑定核心运行模式双选项切换（正常电子屏模式 vs 纸张临摹拍照模式）
   */
  bindModeSwitch() {
    const btnNormal = $('#mode-btn-normal');
    const btnPaper = $('#mode-btn-paper');

    if (btnNormal && btnPaper) {
      btnNormal.addEventListener('click', () => {
        state.set('currentMode', 'normal');
        btnNormal.classList.add('active');
        btnPaper.classList.remove('active');
        $('#paper-mode-instruction-bar').style.display = 'none';
        showToast('已切换至【正常电子屏临摹模式】', 'info', 1500);
      });

      btnPaper.addEventListener('click', () => {
        state.set('currentMode', 'paper_camera');
        btnPaper.classList.add('active');
        btnNormal.classList.remove('active');
        $('#paper-mode-instruction-bar').style.display = 'flex';
        showToast('已开启【纸张临摹拍照模式】！请拿出一张真实白纸开始画作吧！', 'success', 3000);
      });
    }

    // 纸张临摹模式下：“拍照并开启智能比对” 按钮
    const btnTakePaperPhoto = $('#btn-take-paper-photo');
    if (btnTakePaperPhoto) {
      btnTakePaperPhoto.addEventListener('click', () => {
        // 打开相机模态框
        eventBus.emit(EVENTS.MODAL_OPEN, { modalId: 'modal-paper-camera' });
      });
    }
  }
}
