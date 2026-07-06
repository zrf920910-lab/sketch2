/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - UI 视图主层协调器 (UI Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - UI Module
 * ============================================================================
 * 负责统一初始化、组装和统筹管理所有的独立界面交互分控类：
 * 主题风格(Theme)、左侧关卡导航(Sidebar)、顶部工具条(Toolbar)、
 * 色彩调色板(ColorPanel) 以及浮层弹窗(Modal)。
 * 并全局绑定标准的人性化键盘快捷键组合 (Ctrl+Z 撤销, Space+拖动平移视口等)。
 */

import { ThemeController } from './ThemeController.js';
import { SidebarController } from './SidebarController.js';
import { ToolbarController } from './ToolbarController.js';
import { ColorPanelController } from './ColorPanelController.js';
import { ModalController } from './ModalController.js';
import { state } from '../core/State.js';
import { showToast, $ } from '../utils/dom.js';

export class UIController {
  constructor(canvasEngine, scoringEngine, cameraManager) {
    this.canvasEngine = canvasEngine;
    this.scoringEngine = scoringEngine;
    this.cameraManager = cameraManager;

    this.themeController = null;
    this.sidebarController = null;
    this.toolbarController = null;
    this.colorPanelController = null;
    this.modalController = null;
  }

  /**
   * 初始化全部 UI 控制层并挂载快捷键
   */
  init() {
    console.log('[UIController] 正在初始化 UI 架构模块群...');
    this.themeController = new ThemeController();
    this.sidebarController = new SidebarController(this.canvasEngine);
    this.toolbarController = new ToolbarController(this.canvasEngine, this.scoringEngine, this.cameraManager);
    this.colorPanelController = new ColorPanelController();
    this.modalController = new ModalController(this.canvasEngine, this.cameraManager);

    this.bindKeyboardShortcuts();
    this.bindThemeToggleBtn();
    this.bindExportMenu();
  }

  /**
   * 绑定界面主题快换按钮
   */
  bindThemeToggleBtn() {
    const btn = $('#btn-theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        this.themeController.toggle();
      });
    }
  }

  /**
   * 绑定快速导出菜单
   */
  bindExportMenu() {
    const btnExpPNG = $('#btn-top-export-png');
    if (btnExpPNG) {
      btnExpPNG.addEventListener('click', () => {
        import('../export/ExportManager.js').then(m => {
          m.ExportManager.exportArtworkPNG(this.canvasEngine, false);
        });
      });
    }

    const btnExpTrans = $('#btn-top-export-transparent');
    if (btnExpTrans) {
      btnExpTrans.addEventListener('click', () => {
        import('../export/ExportManager.js').then(m => {
          m.ExportManager.exportArtworkPNG(this.canvasEngine, true);
        });
      });
    }

    const btnExpGrid = $('#btn-top-export-grid');
    if (btnExpGrid) {
      btnExpGrid.addEventListener('click', () => {
        import('../export/ExportManager.js').then(m => {
          m.ExportManager.exportComparisonGrid(this.canvasEngine, state.get('currentLevelId'));
        });
      });
    }
  }

  /**
   * 绑定电脑键盘高效快捷操作键 (Keyboard Shortcuts)
   */
  bindKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // 避免在输入框或搜索栏中按键触发快捷键
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;

      // 1. 撤销 Undo (Ctrl+Z / Cmd+Z)
      if (ctrlOrCmd && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        const success = this.canvasEngine.historyManager.undo();
        if (success) showToast('⌨️ 快捷键撤销 (Ctrl+Z)', 'info', 800);
      }

      // 2. 重做 Redo (Ctrl+Y 或 Cmd+Shift+Z)
      if ((ctrlOrCmd && e.key.toLowerCase() === 'y') || (ctrlOrCmd && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        const success = this.canvasEngine.historyManager.redo();
        if (success) showToast('⌨️ 快捷键重做 (Redo)', 'info', 800);
      }

      // 3. 按住空格键临时切换至平移抓手工具 (Spacebar Panning)
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        const cur = state.get('currentTool');
        if (cur !== 'pan') {
          this._tempToolBeforeSpace = cur;
          state.set('currentTool', 'pan');
          if (this.canvasEngine.drawingEl) this.canvasEngine.drawingEl.style.cursor = 'grab';
        }
      }

      // 4. 快捷键 E 临时切换至橡皮擦
      if (e.key.toLowerCase() === 'e' && !ctrlOrCmd) {
        state.set('currentTool', '橡皮擦');
        showToast('⌨️ 切换至橡皮擦工具 (E)', 'info', 800);
      }

      // 5. 快捷键 B 切换至钢笔/铅笔
      if (e.key.toLowerCase() === 'b' && !ctrlOrCmd) {
        state.set('currentTool', 'pen');
        showToast('⌨️ 切换至钢笔画笔 (B)', 'info', 800);
      }

      // 6. 快捷键 I 切换至吸管工具
      if (e.key.toLowerCase() === 'i' && !ctrlOrCmd) {
        state.set('currentTool', 'color_picker');
        showToast('⌨️ 切换至吸管拾色 (I)', 'info', 800);
      }
    });

    // 释放空格键恢复原来工具
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && this._tempToolBeforeSpace) {
        state.set('currentTool', this._tempToolBeforeSpace);
        this._tempToolBeforeSpace = null;
        if (this.canvasEngine.drawingEl) this.canvasEngine.drawingEl.style.cursor = 'crosshair';
      }
    });
  }
}
