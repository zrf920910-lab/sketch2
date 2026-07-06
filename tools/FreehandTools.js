/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 自由手绘画笔工具集 (Freehand Tools)
 * AI Smart Stick-Figure Copying & Drawing Training System - Freehand Tools Module
 * ============================================================================
 * 包含：铅笔 (Pencil)、钢笔 (Pen)、马克笔 (Marker)、毛笔 (Brush)、
 * 水彩笔 (Watercolor)、喷枪 (Airbrush) 与橡皮擦 (Eraser)。
 * 内置二次贝塞尔插值与动态速度压感计算，保证线条流畅丝滑且抗锯齿。
 */

import { distance, getSmoothQuadraticSegments } from '../utils/math.js';
import { hexToRgb } from '../utils/color.js';

export class BaseFreehandTool {
  constructor() {
    this.points = [];
    this.isDrawing = false;
  }

  onPointerDown(pt, e, ctx, brush) {
    this.isDrawing = true;
    this.points = [pt];
    ctx.save();
    this.setupContext(ctx, brush);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, brush.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  onPointerMove(pt, e, ctx, brush) {
    if (!this.isDrawing) return;
    this.points.push(pt);
    
    // 取最后几个点执行二次贝塞尔平滑绘制
    if (this.points.length >= 3) {
      const segs = getSmoothQuadraticSegments(this.points.slice(-4));
      ctx.save();
      this.setupContext(ctx, brush);
      ctx.beginPath();
      segs.forEach(seg => {
        ctx.moveTo(seg.p0.x, seg.p0.y);
        ctx.quadraticCurveTo(seg.p1.x, seg.p1.y, seg.p2.x, seg.p2.y);
      });
      ctx.stroke();
      ctx.restore();
    }
  }

  onPointerUp(pt, e, ctx, brush) {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    this.points = [];
  }

  setupContext(ctx, brush) {
    ctx.strokeStyle = brush.color;
    ctx.fillStyle = brush.color;
    ctx.lineWidth = brush.size;
    ctx.globalAlpha = brush.opacity * brush.flow;
    ctx.lineCap = brush.lineCap || 'round';
    ctx.lineJoin = brush.lineJoin || 'round';
    if (!brush.antiAlias) {
      ctx.imageSmoothingEnabled = false;
    }
  }
}

/**
 * 1. 铅笔工具 (Pencil) - 细腻硬边线条
 */
export class PencilTool extends BaseFreehandTool {
  setupContext(ctx, brush) {
    super.setupContext(ctx, brush);
    ctx.lineWidth = Math.max(1, brush.size * 0.8);
    ctx.globalAlpha = brush.opacity * 0.85; // 铅笔自带一点石墨灰度感
  }
}

/**
 * 2. 钢笔工具 (Pen) - 匀称实线抗锯齿
 */
export class PenTool extends BaseFreehandTool {
  setupContext(ctx, brush) {
    super.setupContext(ctx, brush);
    ctx.lineWidth = brush.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
}

/**
 * 3. 马克笔工具 (Marker) - 半透明平头叠加
 */
export class MarkerTool extends BaseFreehandTool {
  setupContext(ctx, brush) {
    super.setupContext(ctx, brush);
    ctx.lineWidth = brush.size * 2.5; // 马克笔较宽
    ctx.lineCap = 'square';
    ctx.lineJoin = 'bevel';
    ctx.globalAlpha = brush.opacity * 0.45; // 表现透明半层叠
  }
}

/**
 * 4. 毛笔工具 (Brush) - 速度模拟笔压与两端细出锋
 */
export class BrushTool {
  constructor() {
    this.points = [];
    this.lastTime = 0;
    this.isDrawing = false;
  }

  onPointerDown(pt, e, ctx, brush) {
    this.isDrawing = true;
    this.points = [{ x: pt.x, y: pt.y, time: Date.now(), speed: 0 }];
    this.lastTime = Date.now();
  }

  onPointerMove(pt, e, ctx, brush) {
    if (!this.isDrawing) return;
    const now = Date.now();
    const dt = Math.max(1, now - this.lastTime);
    const lastPt = this.points[this.points.length - 1];
    const dist = distance(lastPt, pt);
    const speed = dist / dt; // 像素/毫秒

    this.points.push({ x: pt.x, y: pt.y, time: now, speed });
    this.lastTime = now;

    if (this.points.length >= 3) {
      const len = this.points.length;
      const p0 = this.points[len - 3];
      const p1 = this.points[len - 2];
      const p2 = this.points[len - 1];

      // 速度越快，毛笔线条越细（模拟提笔出锋）；速度慢则变粗（模拟顿笔下压）
      const maxLineWidth = brush.size * 1.8;
      const minLineWidth = Math.max(1, brush.size * 0.3);
      const targetWidth = Math.max(minLineWidth, Math.min(maxLineWidth, maxLineWidth - speed * 15));

      ctx.save();
      ctx.strokeStyle = brush.color;
      ctx.fillStyle = brush.color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = brush.opacity;
      ctx.lineWidth = targetWidth;

      ctx.beginPath();
      const mid1 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
      const mid2 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      ctx.moveTo(mid1.x, mid1.y);
      ctx.quadraticCurveTo(p1.x, p1.y, mid2.x, mid2.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  onPointerUp(pt, e, ctx, brush) {
    this.isDrawing = false;
    this.points = [];
  }
}

/**
 * 5. 水彩笔工具 (Watercolor) - 边缘晕染与混色
 */
export class WatercolorTool extends BaseFreehandTool {
  setupContext(ctx, brush) {
    super.setupContext(ctx, brush);
    ctx.lineWidth = brush.size * 1.5;
    ctx.globalAlpha = brush.opacity * 0.25;
    ctx.shadowColor = brush.color;
    ctx.shadowBlur = Math.max(2, brush.size * 0.4); // 边缘晕染羽化
  }
}

/**
 * 6. 喷枪工具 (Airbrush) - 径向渐变雾化喷涂
 */
export class AirbrushTool {
  constructor() {
    this.isDrawing = false;
  }

  onPointerDown(pt, e, ctx, brush) {
    this.isDrawing = true;
    this.spray(pt, ctx, brush);
  }

  onPointerMove(pt, e, ctx, brush) {
    if (!this.isDrawing) return;
    this.spray(pt, ctx, brush);
  }

  onPointerUp() {
    this.isDrawing = false;
  }

  spray(pt, ctx, brush) {
    const radius = brush.size * 2;
    const rgb = hexToRgb(brush.color);
    const grad = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, radius);
    grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${brush.opacity * 0.4})`);
    grad.addColorStop(0.5, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${brush.opacity * 0.1})`);
    grad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * 7. 橡皮擦工具 (Eraser)
 */
export class EraserTool extends BaseFreehandTool {
  setupContext(ctx, brush) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = brush.size * 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 1.0;
  }
}
