/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 吸管取色工具 (Color Picker / Eyedropper)
 * AI Smart Stick-Figure Copying & Drawing Training System - ColorPicker Module
 * ============================================================================
 * 负责从当前主合成画布的像素坐标点提取真彩 RGB 色素值，
 * 将其自动转换为十六进制 HEX 色码后设为全局当前使用颜色，
 * 并同步追加进系统最近使用颜色历史库。
 */

import { rgbToHex } from '../utils/color.js';
import { state } from '../core/State.js';
import { showToast } from '../utils/dom.js';

export class ColorPickerTool {
  constructor() {
    this.previousTool = null;
  }

  onActivate() {
    // 记录切换吸管前的绘图工具，以便拾色完毕后快捷跳回
    const cur = state.get('currentTool');
    if (cur !== 'color_picker') {
      this.previousTool = cur;
    }
  }

  onPointerDown(pt, e, ctx, brush, layerManager) {
    this.pickColorAt(pt, layerManager);
  }

  onPointerMove(pt, e, ctx, brush, layerManager) {
    // 在移动时可以高亮显示吸管拾色预览（预留）
  }

  onPointerUp(pt, e, ctx, brush, layerManager) {
    this.pickColorAt(pt, layerManager);
    
    // 拾取完成后自动跳回上一把绘画工具
    if (this.previousTool && this.previousTool !== 'color_picker') {
      setTimeout(() => {
        state.set('currentTool', this.previousTool);
      }, 150);
    }
  }

  pickColorAt(pt, layerManager) {
    const x = Math.round(pt.x);
    const y = Math.round(pt.y);
    if (x < 0 || x >= layerManager.width || y < 0 || y >= layerManager.height) return;

    // 为了吸取所有可见图层的真实综合色彩，我们先获得合并结果
    const mergedCanvas = layerManager.exportMergedCanvas(true);
    const mCtx = mergedCanvas.getContext('2d');
    const pixel = mCtx.getImageData(x, y, 1, 1).data;

    const r = pixel[0];
    const g = pixel[1];
    const b = pixel[2];
    const hex = rgbToHex(r, g, b);

    // 更新全局状态颜色
    state.set('brush.color', hex);
    showToast(`吸管成功吸取色彩: ${hex}`, 'success', 1800);
  }
}
