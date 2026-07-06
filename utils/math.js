/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 几何与算法数学工具库 (Math & Spline Utilities)
 * AI Smart Stick-Figure Copying & Drawing Training System - Math Module
 * ============================================================================
 * 提供高效的点对距离计算、夹角推导、数位平滑插值(Catmull-Rom与二阶/三阶贝塞尔曲线平滑)、
 * 多边形碰撞测试与基础数学数值限制函数，支撑60FPS的高流畅画笔运笔与AI边缘相似度评估。
 */

/**
 * 计算平面两点间的欧几里得距离
 */
export function distance(p1, p2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.hypot(dx, dy);
}

/**
 * 计算两点的中心坐标点
 */
export function midPoint(p1, p2) {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
  };
}

/**
 * 计算向量夹角 (弧度制)
 */
export function angleBetween(p1, p2) {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

/**
 * 将值限制在指定最大区间内
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * 线性插值
 */
export function lerp(start, end, amt) {
  return (1 - amt) * start + amt * end;
}

/**
 * 为画笔轨迹生成平滑的二次贝塞尔曲线控制点序列 (Quadratic Bezier Smoothing)
 * 能够彻底消除鼠标或手写笔在快速运笔时的折线与棱角产生
 * @param {Array<{x: number, y: number}>} points 采集到的原始轨迹坐标点集
 * @returns {Array<{p0, p1, p2}>} 适合用于 ctx.quadraticCurveTo 的贝塞尔分段序列
 */
export function getSmoothQuadraticSegments(points) {
  if (points.length < 2) return [];
  if (points.length === 2) {
    return [{
      p0: points[0],
      p1: points[0],
      p2: points[1]
    }];
  }

  const segments = [];
  let p0 = points[0];
  let p1 = points[1];

  for (let i = 1; i < points.length - 1; i++) {
    const mid = midPoint(points[i], points[i + 1]);
    segments.push({
      p0: p0,
      p1: points[i], // 当前点作为贝塞尔控制点
      p2: mid        // 终点落于两点中点
    });
    p0 = mid;
  }

  // 补齐最后一段至真实尾点
  segments.push({
    p0: p0,
    p1: points[points.length - 1],
    p2: points[points.length - 1]
  });

  return segments;
}

/**
 * 根据插值平滑度计算三次贝塞尔曲线控制点 (Cubic Catmull-Rom Spline to Bezier)
 * @param {number} smoothness 平滑系数 (0.0 ~ 1.0)
 */
export function getCubicControlPoints(p0, p1, p2, p3, smoothness = 0.5) {
  const d01 = distance(p0, p1);
  const d12 = distance(p1, p2);
  const d23 = distance(p2, p3);

  const fa = (smoothness * d12) / (d01 + d12 || 1);
  const fb = (smoothness * d12) / (d12 + d23 || 1);

  const cp1 = {
    x: p1.x + fa * (p2.x - p0.x),
    y: p1.y + fa * (p2.y - p0.y)
  };
  const cp2 = {
    x: p2.x - fb * (p3.x - p1.x),
    y: p2.y - fb * (p3.y - p1.y)
  };

  return [cp1, cp2];
}

/**
 * 射线法检测坐标点是否落入封闭多边形内部 (用于AI区域相似度检测与选取判断)
 */
export function pointInPolygon(point, polygon) {
  let isInside = false;
  const x = point.x, y = point.y;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > y) !== (yj > y)) &&
      (x < (xj - xi) * (y - yi) / (yj - yi || 0.0001) + xi);
    if (intersect) isInside = !isInside;
  }
  return isInside;
}

/**
 * 计算由多个点构成的边界框 (Bounding Box)
 */
export function getBoundingBox(points) {
  if (!points || points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    minX, minY, maxX, maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2
  };
}
