/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 几何图形与钢笔路径工具 (Shape Tools)
 * AI Smart Stick-Figure Copying & Drawing Training System - Shape Tools Module
 * ============================================================================
 * 支持：直线 (Line)、矩形 (Rectangle)、圆形 (Circle)、正多边形 (Polygon)、
 * 贝塞尔曲线 (Bezier Curve) 与 钢笔路径 (Pen Path)。
 * 在拖动运笔过程中利用快照还原来支持高精度的实时几何预览图形提示。
 */

import { distance } from '../utils/math.js';

export class BaseShapeTool {
  constructor() {
    this.startPoint = null;
    this.currentPoint = null;
    this.isDrawing = false;
    this.snapshot = null;
  }

  onPointerDown(pt, e, ctx, brush, layerManager) {
    this.isDrawing = true;
    this.startPoint = { ...pt };
    this.currentPoint = { ...pt };
    const activeLayer = layerManager.getActiveLayer();
    if (activeLayer) {
      this.snapshot = activeLayer.ctx.getImageData(0, 0, layerManager.width, layerManager.height);
    }
  }

  onPointerMove(pt, e, ctx, brush, layerManager) {
    if (!this.isDrawing) return;
    this.currentPoint = { ...pt };
    if (this.snapshot) {
      ctx.putImageData(this.snapshot, 0, 0);
    }
    this.drawShape(ctx, this.startPoint, this.currentPoint, brush);
  }

  onPointerUp(pt, e, ctx, brush, layerManager) {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    if (this.snapshot) {
      ctx.putImageData(this.snapshot, 0, 0);
    }
    this.drawShape(ctx, this.startPoint, pt, brush);
    this.startPoint = null;
    this.currentPoint = null;
    this.snapshot = null;
  }

  setupContext(ctx, brush) {
    ctx.strokeStyle = brush.color;
    ctx.fillStyle = brush.color;
    ctx.lineWidth = brush.size;
    ctx.globalAlpha = brush.opacity;
    ctx.lineCap = brush.lineCap || 'round';
    ctx.lineJoin = brush.lineJoin || 'round';
  }

  drawShape(ctx, p1, p2, brush) {}
}

/**
 * 1. 直线工具 (Line)
 */
export class LineTool extends BaseShapeTool {
  drawShape(ctx, p1, p2, brush) {
    ctx.save();
    this.setupContext(ctx, brush);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 2. 矩形工具 (Rectangle)
 */
export class RectangleTool extends BaseShapeTool {
  drawShape(ctx, p1, p2, brush) {
    ctx.save();
    this.setupContext(ctx, brush);
    const x = Math.min(p1.x, p2.x);
    const y = Math.min(p1.y, p2.y);
    const w = Math.abs(p2.x - p1.x);
    const h = Math.abs(p2.y - p1.y);
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 3. 圆形/椭圆工具 (Circle / Ellipse)
 */
export class CircleTool extends BaseShapeTool {
  drawShape(ctx, p1, p2, brush) {
    ctx.save();
    this.setupContext(ctx, brush);
    const cx = (p1.x + p2.x) / 2;
    const cy = (p1.y + p2.y) / 2;
    const rx = Math.abs(p2.x - p1.x) / 2;
    const ry = Math.abs(p2.y - p1.y) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 4. 多边形工具 (Polygon - 默认正五边形)
 */
export class PolygonTool extends BaseShapeTool {
  constructor(sides = 5) {
    super();
    this.sides = sides;
  }

  drawShape(ctx, p1, p2, brush) {
    ctx.save();
    this.setupContext(ctx, brush);
    const cx = p1.x;
    const cy = p1.y;
    const radius = distance(p1, p2);
    const angleOffset = Math.atan2(p2.y - p1.y, p2.x - p1.x);

    ctx.beginPath();
    for (let i = 0; i < this.sides; i++) {
      const angle = angleOffset + (i * 2 * Math.PI) / this.sides;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 5. 贝塞尔曲线工具 (Bezier Curve)
 * 交互流程：第一次拖拽确定起止点，第二/三次点击拖动设置控制点
 */
export class BezierCurveTool {
  constructor() {
    this.step = 0; // 0: 未开始; 1: 设置起点和终点; 2: 设置控制点1; 3: 设置控制点2
    this.p0 = null;
    this.p3 = null;
    this.cp1 = null;
    this.cp2 = null;
    this.snapshot = null;
  }

  onPointerDown(pt, e, ctx, brush, layerManager) {
    const activeLayer = layerManager.getActiveLayer();
    if (this.step === 0) {
      this.p0 = { ...pt };
      this.p3 = { ...pt };
      this.cp1 = { ...pt };
      this.cp2 = { ...pt };
      if (activeLayer) {
        this.snapshot = activeLayer.ctx.getImageData(0, 0, layerManager.width, layerManager.height);
      }
      this.step = 1;
    } else if (this.step === 1) {
      this.cp1 = { ...pt };
      this.step = 2;
    } else if (this.step === 2) {
      this.cp2 = { ...pt };
      this.step = 3;
    }
  }

  onPointerMove(pt, e, ctx, brush, layerManager) {
    if (this.step === 0) return;
    if (this.snapshot) {
      ctx.putImageData(this.snapshot, 0, 0);
    }
    if (this.step === 1) {
      this.p3 = { ...pt };
      // 默认控制点平分
      this.cp1 = { x: (this.p0.x * 2 + this.p3.x) / 3, y: (this.p0.y * 2 + this.p3.y) / 3 };
      this.cp2 = { x: (this.p0.x + this.p3.x * 2) / 3, y: (this.p0.y + this.p3.y * 2) / 3 };
    } else if (this.step === 2) {
      this.cp1 = { ...pt };
    } else if (this.step === 3) {
      this.cp2 = { ...pt };
    }
    this.drawBezier(ctx, brush);
  }

  onPointerUp(pt, e, ctx, brush, layerManager) {
    if (this.step === 3) {
      if (this.snapshot) ctx.putImageData(this.snapshot, 0, 0);
      this.drawBezier(ctx, brush);
      this.step = 0;
      this.snapshot = null;
    }
  }

  drawBezier(ctx, brush) {
    ctx.save();
    ctx.strokeStyle = brush.color;
    ctx.lineWidth = brush.size;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.p0.x, this.p0.y);
    ctx.bezierCurveTo(this.cp1.x, this.cp1.y, this.cp2.x, this.cp2.y, this.p3.x, this.p3.y);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * 6. 钢笔路径工具 (Pen Path Tool) - 连续点击生成节点，点击首点或双击闭合
 */
export class PenPathTool {
  constructor() {
    this.points = [];
    this.isDrawing = false;
    this.snapshot = null;
  }

  onPointerDown(pt, e, ctx, brush, layerManager) {
    const activeLayer = layerManager.getActiveLayer();
    if (!this.isDrawing) {
      this.isDrawing = true;
      this.points = [{ ...pt }];
      if (activeLayer) {
        this.snapshot = activeLayer.ctx.getImageData(0, 0, layerManager.width, layerManager.height);
      }
    } else {
      // 如果点击靠近起点则自动闭合路径并结束
      if (this.points.length >= 3 && distance(pt, this.points[0]) < 15) {
        this.finishPath(ctx, brush, true);
        return;
      }
      this.points.push({ ...pt });
    }
  }

  onPointerMove(pt, e, ctx, brush) {
    if (!this.isDrawing || this.points.length === 0) return;
    if (this.snapshot) {
      ctx.putImageData(this.snapshot, 0, 0);
    }
    this.drawPathPreview(ctx, brush, pt);
  }

  onPointerUp(pt, e, ctx, brush) {
    // 保持连续模式不自动结束
  }

  drawPathPreview(ctx, brush, currentCursor) {
    ctx.save();
    ctx.strokeStyle = brush.color;
    ctx.lineWidth = brush.size;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    this.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    if (currentCursor) {
      ctx.lineTo(currentCursor.x, currentCursor.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  finishPath(ctx, brush, close = false) {
    if (!this.isDrawing || this.points.length === 0) return;
    if (this.snapshot) ctx.putImageData(this.snapshot, 0, 0);
    ctx.save();
    ctx.strokeStyle = brush.color;
    ctx.lineWidth = brush.size;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    this.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    if (close && this.points.length > 2) {
      ctx.closePath();
    }
    ctx.stroke();
    ctx.restore();
    this.isDrawing = false;
    this.points = [];
    this.snapshot = null;
  }
}
