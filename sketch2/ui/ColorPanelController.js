/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 颜色管理面板与调色板控制器 (Color Panel Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Color Panel Module
 * ============================================================================
 * 负责页面颜色模块的全面交互与色值转换绑定：
 * 1. Apple / Figma 风格预设色阶调色板快选。
 * 2. HEX / RGB / HSV 三大标准化色彩空间数值实时互调与动态反映。
 * 3. 最近使用色彩 (Recent Colors) 与个人精选收藏夹 (Favorite Colors) 动态同步。
 * 4. 快捷唤起主画布吸管取色工具 (Eyedropper)。
 */

import { DEFAULT_PALETTE, EVENTS } from '../config/constants.js';
import { hexToRgb, rgbToHex, rgbToHsv, hsvToRgb } from '../utils/color.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';
import { $, $$, createElement, showToast } from '../utils/dom.js';

export class ColorPanelController {
  constructor() {
    this.init();
  }

  init() {
    this.renderPresetPalette();
    this.renderRecentColors();
    this.renderFavoriteColors();
    this.bindColorInputs();

    // 监听颜色变化，更新调色板 UI 状态
    eventBus.on(EVENTS.COLOR_CHANGE, ({ color }) => {
      this.updateUIFromHex(color);
      this.renderRecentColors();
    });
  }

  /**
   * 渲染预设调色板色块
   */
  renderPresetPalette() {
    const container = $('#preset-palette-grid');
    if (!container) return;
    container.innerHTML = '';

    DEFAULT_PALETTE.forEach(hex => {
      const swatch = createElement('div', 'color-swatch-item', {
        style: { backgroundColor: hex },
        title: `选择颜色 ${hex}`,
        onclick: () => {
          state.set('brush.color', hex);
        }
      });
      container.appendChild(swatch);
    });
  }

  /**
   * 渲染最近使用的颜色列表
   */
  renderRecentColors() {
    const container = $('#recent-colors-list');
    if (!container) return;
    container.innerHTML = '';

    const list = state.get('recentColors') || [];
    list.forEach(hex => {
      const swatch = createElement('div', 'color-swatch-mini', {
        style: { backgroundColor: hex },
        title: `近期使用: ${hex}`,
        onclick: () => {
          state.set('brush.color', hex);
        }
      });
      container.appendChild(swatch);
    });
  }

  /**
   * 渲染收藏的精选颜色列表
   */
  renderFavoriteColors() {
    const container = $('#favorite-colors-list');
    if (!container) return;
    container.innerHTML = '';

    const list = state.get('favoriteColors') || [];
    list.forEach(hex => {
      const swatch = createElement('div', 'color-swatch-mini', {
        style: { backgroundColor: hex },
        title: `收藏颜色: ${hex}`,
        onclick: () => {
          state.set('brush.color', hex);
        }
      });
      container.appendChild(swatch);
    });
  }

  /**
   * 绑定 RGB/HSV/HEX 数值输入与吸管切换
   */
  bindColorInputs() {
    // 1. HEX 文本框
    const inputHex = $('#input-color-hex');
    if (inputHex) {
      inputHex.addEventListener('change', (e) => {
        let val = e.target.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val)) {
          state.set('brush.color', val.toUpperCase());
        } else {
          showToast('请输入正确的 3 或 6 位十六进制颜色，例如 #FF3B30', 'warning');
          e.target.value = state.get('brush.color');
        }
      });
    }

    // 2. 原生系统颜色选择器 (Color Picker Input)
    const nativePicker = $('#native-color-picker');
    if (nativePicker) {
      nativePicker.addEventListener('input', (e) => {
        state.set('brush.color', e.target.value.toUpperCase());
      });
    }

    // 3. 吸管工具快捷按钮
    const btnEyedropper = $('#btn-trigger-eyedropper');
    if (btnEyedropper) {
      btnEyedropper.addEventListener('click', () => {
        state.set('currentTool', 'color_picker');
        showToast('吸管已就绪，请在画布任意位置点击吸取颜色！', 'info', 2000);
      });
    }

    // 4. 将当前颜色加入/移除收藏夹按钮
    const btnFavCol = $('#btn-fav-current-color');
    if (btnFavCol) {
      btnFavCol.addEventListener('click', () => {
        const curCol = state.get('brush.color');
        let favs = state.get('favoriteColors') || [];
        if (favs.includes(curCol)) {
          favs = favs.filter(c => c !== curCol);
          showToast(`已将 ${curCol} 从收藏中移除`, 'info');
        } else {
          favs.push(curCol);
          showToast(`已成功收藏颜色 ${curCol}`, 'success');
        }
        state.set('favoriteColors', favs);
        this.renderFavoriteColors();
      });
    }
  }

  /**
   * 当颜色由外部或调色板改变时，同步计算并设置 HEX、RGB 与 HSV 输入框显示值
   */
  updateUIFromHex(hex) {
    const inputHex = $('#input-color-hex');
    const nativePicker = $('#native-color-picker');
    const displaySwatch = $('#current-color-preview-box');

    if (inputHex) inputHex.value = hex.toUpperCase();
    if (nativePicker) nativePicker.value = hex.length === 7 ? hex : '#000000';
    if (displaySwatch) displaySwatch.style.backgroundColor = hex;

    // 转换计算 RGB 与 HSV 数值展示 (若有对应展示节点则更新)
    const rgb = hexToRgb(hex);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    
    const rEl = $('#val-rgb-r'); if (rEl) rEl.textContent = rgb.r;
    const gEl = $('#val-rgb-g'); if (gEl) gEl.textContent = rgb.g;
    const bEl = $('#val-rgb-b'); if (bEl) bEl.textContent = rgb.b;

    const hEl = $('#val-hsv-h'); if (hEl) hEl.textContent = `${hsv.h}°`;
    const sEl = $('#val-hsv-s'); if (sEl) sEl.textContent = `${hsv.s}%`;
    const vEl = $('#val-hsv-v'); if (vEl) vEl.textContent = `${hsv.v}%`;
  }
}
