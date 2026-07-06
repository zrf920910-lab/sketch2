/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 主题风格与暗色模式控制器 (Theme Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Theme Module
 * ============================================================================
 * 负责在深色模式 (Dark Mode) 与亮色模式 (Light Mode) 之间流畅切换。
 * 采用 Apple Human Interface / Figma / Notion 现代毛玻璃 (Glassmorphism)
 * CSS 变量映射机制，并在切换时通过 EventBus 通知所有画板重绘网格色彩。
 */

import { EVENTS } from '../config/constants.js';
import { state } from '../core/State.js';
import { localStore } from '../storage/LocalStorageManager.js';
import { eventBus } from '../core/EventBus.js';
import { $ } from '../utils/dom.js';

export class ThemeController {
  constructor() {
    this.init();
  }

  init() {
    // 优先读取本地持久化偏好，否则采用深色模式
    const savedTheme = localStore.get('theme', 'dark');
    this.applyTheme(savedTheme, true);

    eventBus.on(EVENTS.THEME_CHANGE, ({ theme }) => {
      this.applyTheme(theme, false);
    });
  }

  /**
   * 应用或切换主题
   * @param {string} theme 'dark' | 'light'
   * @param {boolean} [silent=false] 是否静默更新不发送广播
   */
  applyTheme(theme, silent = false) {
    document.documentElement.setAttribute('data-theme', theme);
    localStore.set('theme', theme);
    
    if (!silent) {
      state.set('theme', theme, true);
      eventBus.emit(EVENTS.THEME_CHANGE, { theme });
    }

    // 更新界面主题切换按钮的图标文案
    const btn = $('#btn-theme-toggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? '🌞 <span class="btn-text">亮色模式</span>' : '🌙 <span class="btn-text">深色模式</span>';
      btn.title = theme === 'dark' ? '切换至亮色模式' : '切换至深色模式';
    }
  }

  /**
   * 快捷翻转当前主题
   */
  toggle() {
    const cur = state.get('theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
  }
}
