/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 多图层系统管理模块 (Layer Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - Layer Module
 * ============================================================================
 * 负责管理画布图层结构。默认构建4大基础图层：
 * 1. 背景层 (Background Layer): 渲染白色底与可选方格网格
 * 2. 参考层 (Reference Layer): 支持半透明水印底图，辅助初学者透写临摹
 * 3. 绘画层 (Drawing Layer): 用户实际操作绘制主区域
 * 4. 标注层 (Annotation Layer): AI 自动评分完成后展示局部误差热力图与修改引导高亮
 * 并预留无限自定义图层(无限叠加、合并图层、调整不透明度、隔离查看)扩展接口。
 */

import { LAYER_TYPES, SYSTEM_CONFIG } from '../config/constants.js';

export class LayerManager {
  constructor(width = SYSTEM_CONFIG.DEFAULT_CANVAS_WIDTH, height = SYSTEM_CONFIG.DEFAULT_CANVAS_HEIGHT) {
    this.width = width;
    this.height = height;
    this.layers = [];
    this.activeLayerId = null;
    this.initDefaultLayers();
  }

  /**
   * 初始化4大基础独立图层
   */
  initDefaultLayers() {
    this.addLayer(LAYER_TYPES.BACKGROUND, '背景层', true, 1.0);
    this.addLayer(LAYER_TYPES.REFERENCE, '参考底图层', false, 0.3); // 默认隐藏，开启时以30%透明度显示
    const drawLayer = this.addLayer(LAYER_TYPES.DRAWING, '主绘制层', true, 1.0);
    this.addLayer(LAYER_TYPES.ANNOTATION, 'AI评分热力图层', false, 0.8);

    this.activeLayerId = drawLayer.id;
  }

  /**
   * 创建并加入一个新图层
   * @param {string} type 图层类型或标识 ID
   * @param {string} name 显示名称
   * @param {boolean} [visible=true] 是否可见
   * @param {number} [opacity=1.0] 不透明度 0~1
   */
  addLayer(type, name, visible = true, opacity = 1.0) {
    // 优先尝试使用 OffscreenCanvas (若浏览器不支持则降级至普通 DOM Canvas)
    let canvas;
    if (typeof OffscreenCanvas !== 'undefined') {
      canvas = new OffscreenCanvas(this.width, this.height);
    } else {
      canvas = document.createElement('canvas');
      canvas.width = this.width;
      canvas.height = this.height;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    const layer = {
      id: type + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      type,
      name,
      visible,
      opacity,
      canvas,
      ctx,
      isLocked: false
    };

    this.layers.push(layer);
    return layer;
  }

  /**
   * 获取指定的图层对象
   * @param {string} idOrType 图层唯一 ID 或 图层常量类型
   */
  getLayer(idOrType) {
    return this.layers.find(l => l.id === idOrType || l.type === idOrType) || null;
  }

  /**
   * 获取当前激活的操作绘制层
   */
  getActiveLayer() {
    return this.getLayer(this.activeLayerId) || this.getLayer(LAYER_TYPES.DRAWING);
  }

  /**
   * 设置激活图层
   */
  setActiveLayer(id) {
    const layer = this.getLayer(id);
    if (layer && !layer.isLocked) {
      this.activeLayerId = layer.id;
    }
  }

  /**
   * 调整画布与全部子图层尺寸
   */
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.layers.forEach(layer => {
      // 保存原有画布内容
      const oldCanvas = layer.canvas;
      if (typeof OffscreenCanvas !== 'undefined') {
        layer.canvas = new OffscreenCanvas(width, height);
      } else {
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        layer.canvas = c;
      }
      layer.ctx = layer.canvas.getContext('2d', { willReadFrequently: true });
      layer.ctx.drawImage(oldCanvas, 0, 0);
    });
  }

  /**
   * 清空指定或全部绘制内容
   */
  clearLayer(idOrType) {
    const layer = this.getLayer(idOrType);
    if (layer) {
      layer.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  /**
   * 按照图层顺序与不透明度，将所有可见图层复合合成输出到目标主 Canvas
   * @param {CanvasRenderingContext2D} targetCtx 网页显示的真实 Canvas 2D 上下文
   */
  renderTo(targetCtx) {
    targetCtx.clearRect(0, 0, this.width, this.height);
    
    for (const layer of this.layers) {
      if (!layer.visible || layer.opacity <= 0) continue;
      
      targetCtx.save();
      targetCtx.globalAlpha = layer.opacity;
      targetCtx.drawImage(layer.canvas, 0, 0);
      targetCtx.restore();
    }
  }

  /**
   * 导出最终合成的作品图 (支持纯透明背景或带白色背景)
   * @param {boolean} [includeBackground=true] 是否导出白色背景层
   * @returns {HTMLCanvasElement|OffscreenCanvas}
   */
  exportMergedCanvas(includeBackground = true) {
    let out;
    if (typeof OffscreenCanvas !== 'undefined') {
      out = new OffscreenCanvas(this.width, this.height);
    } else {
      out = document.createElement('canvas');
      out.width = this.width; out.height = this.height;
    }
    const ctx = out.getContext('2d');
    
    for (const layer of this.layers) {
      if (!layer.visible) continue;
      if (!includeBackground && layer.type === LAYER_TYPES.BACKGROUND) continue;
      if (layer.type === LAYER_TYPES.ANNOTATION) continue; // 导出作品时不包含评分错误标记层
      
      ctx.save();
      ctx.globalAlpha = layer.opacity;
      ctx.drawImage(layer.canvas, 0, 0);
      ctx.restore();
    }
    return out;
  }
}
