/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 画布视口控制与网格系统 (Viewport Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Viewport Module
 * ============================================================================
 * 负责左右两大画布（左侧示例区、右侧用户绘图区）的矩阵空间变换：
 * 支持滚轮缩放、空格+拖动平移、移动端双指捏合缩放 (Pinch-Zoom)、
 * 视口复位中心、辅助正方格网格、十字参考中心线以及黄金比例导向线的实时矢量绘制。
 */

import { clamp } from '../utils/math.js';
import { state } from '../core/State.js';

export class ViewportController {
  constructor(canvasWidth, canvasHeight) {
    this.width = canvasWidth;
    this.height = canvasHeight;
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.rotation = 0; // 弧度
    this.mirrorX = false;
    
    this.minZoom = 0.2;
    this.maxZoom = 8.0;
  }

  /**
   * 缩放画布视口
   * @param {number} deltaZoom 缩放增量
   * @param {number} [centerX] 缩放焦点的 Canvas 相对坐标
   * @param {number} [centerY]
   */
  zoomBy(deltaZoom, centerX = this.width / 2, centerY = this.height / 2) {
    const oldZoom = this.zoom;
    const newZoom = clamp(oldZoom * (1 + deltaZoom), this.minZoom, this.maxZoom);
    if (oldZoom === newZoom) return;

    // 围绕鼠标焦点计算位移偏移
    this.panX = centerX - (centerX - this.panX) * (newZoom / oldZoom);
    this.panY = centerY - (centerY - this.panY) * (newZoom / oldZoom);
    this.zoom = newZoom;
  }

  /**
   * 平移画布视口
   */
  panBy(dx, dy) {
    this.panX += dx;
    this.panY += dy;
  }

  /**
   * 设置绝对平移与缩放
   */
  setTransform(zoom, panX, panY, rotation = 0, mirrorX = false) {
    this.zoom = clamp(zoom, this.minZoom, this.maxZoom);
    this.panX = panX;
    this.panY = panY;
    this.rotation = rotation;
    this.mirrorX = mirrorX;
  }

  /**
   * 复位到适屏全显状态
   */
  reset() {
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.rotation = 0;
    this.mirrorX = false;
  }

  /**
   * 将屏幕交互点坐标转换到画布物理坐标 (Screen to Canvas Coordinates)
   */
  screenToCanvas(screenX, screenY) {
    let x = (screenX - this.panX) / this.zoom;
    let y = (screenY - this.panY) / this.zoom;

    if (this.mirrorX) {
      x = this.width - x;
    }
    return { x, y };
  }

  /**
   * 将画布物理坐标转换回屏幕视口坐标 (Canvas to Screen)
   */
  canvasToScreen(canvasX, canvasY) {
    let x = canvasX;
    if (this.mirrorX) {
      x = this.width - x;
    }
    return {
      x: x * this.zoom + this.panX,
      y: canvasY * this.zoom + this.panY
    };
  }

  /**
   * 应用视口变换矩阵到 CanvasContext
   * @param {CanvasRenderingContext2D} ctx
   */
  applyTransform(ctx) {
    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);
    if (this.rotation !== 0) {
      ctx.translate(this.width / 2, this.height / 2);
      ctx.rotate(this.rotation);
      ctx.translate(-this.width / 2, -this.height / 2);
    }
    if (this.mirrorX) {
      ctx.translate(this.width, 0);
      ctx.scale(-1, 1);
    }
  }

  /**
   * 绘制底格与辅助参考线 (用于示例图与绘图层背景)
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} options 辅助线配置 { showGrid, showRefLines, showPropLines, gridSize, isDarkTheme }
   */
  renderGridAndGuidelines(ctx, options = {}) {
    const {
      showGrid = true,
      showRefLines = true,
      showPropLines = false,
      gridSize = 40,
      isDarkTheme = true
    } = options;

    ctx.save();
    ctx.lineWidth = 1 / this.zoom; // 保持细线视口恒定比例

    // 1. 正方格网格 (Grid)
    if (showGrid && gridSize > 0) {
      ctx.strokeStyle = isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
      ctx.beginPath();
      for (let x = 0; x <= this.width; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, this.height);
      }
      for (let y = 0; y <= this.height; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(this.width, y);
      }
      ctx.stroke();
    }

    // 2. 辅助参考十字中心线 (Reference Center Lines)
    if (showRefLines) {
      ctx.strokeStyle = isDarkTheme ? 'rgba(10, 132, 255, 0.4)' : 'rgba(0, 122, 255, 0.4)';
      ctx.setLineDash([6 / this.zoom, 4 / this.zoom]);
      ctx.beginPath();
      // 垂直中线
      ctx.moveTo(this.width / 2, 0); ctx.lineTo(this.width / 2, this.height);
      // 水平中线
      ctx.moveTo(0, this.height / 2); ctx.lineTo(this.width, this.height / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. 辅助黄金分割与比例对角线 (Proportion & Golden Ratio Lines)
    if (showPropLines) {
      ctx.strokeStyle = isDarkTheme ? 'rgba(255, 149, 0, 0.4)' : 'rgba(255, 149, 0, 0.5)';
      ctx.beginPath();
      // 对角线
      ctx.moveTo(0, 0); ctx.lineTo(this.width, this.height);
      ctx.moveTo(this.width, 0); ctx.lineTo(0, this.height);
      // 三分线 (九宫格)
      const w3 = this.width / 3, h3 = this.height / 3;
      ctx.moveTo(w3, 0); ctx.lineTo(w3, this.height);
      ctx.moveTo(w3 * 2, 0); ctx.lineTo(w3 * 2, this.height);
      ctx.moveTo(0, h3); ctx.lineTo(this.width, h3);
      ctx.moveTo(0, h3 * 2); ctx.lineTo(this.width, h3 * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
