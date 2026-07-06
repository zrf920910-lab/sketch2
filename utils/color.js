/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 色彩转换与相似度计算模块 (Color Utilities)
 * AI Smart Stick-Figure Copying & Drawing Training System - Color Module
 * ============================================================================
 * 支持 HEX、RGB、RGBA、HSV 之间的全互转，提供高精度色彩相似度欧氏距离计算(Delta-E 简化算法)，
 * 支撑调色板交互、吸管工具(Eyedropper)实时拾色与 AI 色彩分布相似度自动判定。
 */

/**
 * 将 HEX 颜色字符串转换为 RGB/RGBA 对象
 * @param {string} hex '#FF3B30' 或 '#FF3B3080'
 */
export function hexToRgb(hex) {
  let c = hex.replace(/^#/, '');
  if (c.length === 3) {
    c = c.split('').map(char => char + char).join('');
  }
  const num = parseInt(c.substring(0, 6), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  let a = 1;
  if (c.length === 8) {
    a = parseInt(c.substring(6, 8), 16) / 255;
  }
  return { r, g, b, a };
}

/**
 * 将 RGB 转换回 HEX 字符串
 */
export function rgbToHex(r, g, b, a = 1) {
  const toHex = (val) => {
    const hex = Math.round(Math.max(0, Math.min(255, val))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  let hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a < 1) {
    hex += toHex(a * 255);
  }
  return hex.toUpperCase();
}

/**
 * RGB 转换为 HSV (Hue, Saturation, Value)
 * @returns {Object} { h: 0-360, s: 0-100, v: 0-100 }
 */
export function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, v = max;
  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max === min) {
    h = 0; // 纯灰度
  } else {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100)
  };
}

/**
 * HSV 转换为 RGB
 */
export function hsvToRgb(h, s, v) {
  s /= 100; v /= 100;
  let r = 0, g = 0, b = 0;
  const i = Math.floor(h / 60);
  const f = h / 60 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 计算两个色彩在 RGB 空间中的相似度/差距 (0 ~ 100 分，100分为完全相近)
 * 采用加权欧氏距离模拟人眼对绿、红、蓝的不同敏感度 (Redmean Color Difference)
 */
export function colorSimilarity(hex1, hex2) {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const rMean = (c1.r + c2.r) / 2;
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;

  const distance = Math.sqrt(
    ((2 + rMean / 256) * dr * dr) +
    (4 * dg * dg) +
    ((2 + (255 - rMean) / 256) * db * db)
  );

  // RGB空间在加权算法下的最大理论距离约 765
  const maxDistance = 765;
  const similarity = Math.max(0, 100 - (distance / maxDistance) * 100);
  return Math.round(similarity * 10) / 10;
}

/**
 * 判断颜色是否为高亮色（用于自动决定文字应该黑色还是白色显示，保证最佳可读性）
 */
export function isLightColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  // YIQ 亮度公式
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return yiq >= 128;
}

/**
 * 两个颜色之间的透明度混合
 */
export function blendColors(baseHex, overlayHex, opacity = 0.5) {
  const b = hexToRgb(baseHex);
  const o = hexToRgb(overlayHex);
  const r = Math.round((1 - opacity) * b.r + opacity * o.r);
  const g = Math.round((1 - opacity) * b.g + opacity * o.g);
  const bVal = Math.round((1 - opacity) * b.b + opacity * o.b);
  return rgbToHex(r, g, bVal);
}
