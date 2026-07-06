/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 系统全局常量配置
 * AI Smart Stick-Figure Copying & Drawing Training System - System Constants
 * ============================================================================
 * 集中管理项目中所有事件名称、工具类型、图层配置、关卡阶段定义与默认参数。
 * Designed for modular decoupling, scalability, and easy migration to PWA/Electron/Mobile.
 */

export const SYSTEM_CONFIG = {
  APP_NAME: 'AI智能简笔画临摹训练系统',
  APP_VERSION: '2.5.0-PRO',
  STORAGE_PREFIX: 'ai_drawing_sys_',
  DB_NAME: 'AIDrawTrainingDB',
  DB_VERSION: 1,
  MAX_HISTORY_STEPS: 50, // 无限撤销机制下的内存安全上限
  TARGET_FPS: 60,
  DEFAULT_CANVAS_WIDTH: 800,
  DEFAULT_CANVAS_HEIGHT: 800
};

/**
 * 全局事件发布/订阅名称常量
 * EventBus Event Names
 */
export const EVENTS = {
  // 状态改变事件
  STATE_CHANGE: 'STATE_CHANGE',
  THEME_CHANGE: 'THEME_CHANGE',
  MODE_CHANGE: 'MODE_CHANGE', // Normal Copy vs Paper Copy (纸张临摹模式)
  
  // 关卡事件
  LEVEL_SELECT: 'LEVEL_SELECT',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  LEVEL_SEARCH: 'LEVEL_SEARCH',
  LEVEL_FAVORITE_TOGGLE: 'LEVEL_FAVORITE_TOGGLE',
  
  // 画布与绘画事件
  CANVAS_READY: 'CANVAS_READY',
  DRAW_START: 'DRAW_START',
  DRAW_MOVE: 'DRAW_MOVE',
  DRAW_END: 'DRAW_END',
  TOOL_CHANGE: 'TOOL_CHANGE',
  COLOR_CHANGE: 'COLOR_CHANGE',
  BRUSH_PARAM_CHANGE: 'BRUSH_PARAM_CHANGE',
  HISTORY_CHANGE: 'HISTORY_CHANGE',
  ZOOM_CHANGE: 'ZOOM_CHANGE',
  GRID_TOGGLE: 'GRID_TOGGLE',
  REF_LINE_TOGGLE: 'REF_LINE_TOGGLE',
  
  // AI评分与摄像头事件
  SCORE_START: 'SCORE_START',
  SCORE_COMPLETE: 'SCORE_COMPLETE',
  CAMERA_OPEN: 'CAMERA_OPEN',
  CAMERA_CAPTURE: 'CAMERA_CAPTURE',
  PAPER_PROCESS_COMPLETE: 'PAPER_PROCESS_COMPLETE',
  
  // 导出事件
  EXPORT_START: 'EXPORT_START',
  EXPORT_COMPLETE: 'EXPORT_COMPLETE',
  
  // UI通知
  TOAST_SHOW: 'TOAST_SHOW',
  MODAL_OPEN: 'MODAL_OPEN',
  MODAL_CLOSE: 'MODAL_CLOSE'
};

/**
 * 画笔与操作工具类型定义
 */
export const TOOL_TYPES = {
  PENCIL: 'pencil',         // 铅笔 - 细腻线条，适合起稿
  PEN: 'pen',               // 钢笔 - 匀称实线，抗锯齿强
  MARKER: 'marker',         // 马克笔 - 半透明叠加，平滑宽边
  BRUSH: 'brush',           // 毛笔 - 速度/压力反馈，两端自然细平滑过渡
  WATERCOLOR: 'watercolor', // 水彩笔 - 边缘渲染与混色效果
  AIRBRUSH: 'airbrush',     // 喷枪 - 径向渐变雾化喷涂
  ERASER: '橡皮擦',         // 橡皮擦 - 擦除当前图层路径
  LINE: 'line',             // 直线工具
  RECTANGLE: 'rectangle',   // 矩形
  CIRCLE: 'circle',         // 圆形
  POLYGON: 'polygon',       // 多边形
  BEZIER: 'bezier',         // 贝塞尔曲线
  PEN_PATH: 'pen_path',     // 钢笔路径
  FILL: 'fill',             // 桶填充 (Flood Fill)
  COLOR_PICKER: 'color_picker' // 吸管工具
};

/**
 * 图层类型定义
 */
export const LAYER_TYPES = {
  BACKGROUND: 'background', // 背景层（网格、底色）
  REFERENCE: 'reference',   // 参考层（水印临摹底图）
  DRAWING: 'drawing',       // 绘画层（用户实操绘制）
  ANNOTATION: 'annotation'  // 标注层（AI评分错误热力图高亮）
};

/**
 * 训练关卡阶段定义 (总共30关)
 */
export const STAGES = {
  STAGE_1: {
    id: 1,
    name: '第一阶段：单线条简笔画',
    desc: '仅黑线、无颜色、无阴影，训练基础线条流畅度与比例理解',
    range: [1, 10]
  },
  STAGE_2: {
    id: 2,
    name: '第二阶段：漫画卡通风格',
    desc: 'Q版人物、动漫动物与场景，引入基础色彩搭配与简单阴影造型',
    range: [11, 20]
  },
  STAGE_3: {
    id: 3,
    name: '第三阶段：高级艺术绘画',
    desc: '油画、水墨、彩铅与风景静物，涉及渐变混色、复杂线条纹理与光影',
    range: [21, 30]
  }
};

/**
 * 预设调色板色彩 (Apple / Notion / Figma 高级色彩规范)
 */
export const DEFAULT_PALETTE = [
  '#000000', '#FFFFFF', '#333333', '#8E8E93', '#C7C7CC', 
  '#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', 
  '#5856D6', '#AF52DE', '#FF2D55', '#A2845E', '#8B572A',
  '#E6F2FF', '#D4F5E9', '#FFF3D1', '#FFE5E5', '#F2E6FF'
];

/**
 * 默认画笔配置参数
 */
export const DEFAULT_BRUSH_PARAMS = {
  tool: TOOL_TYPES.PEN,
  color: '#000000',
  size: 4,
  opacity: 1.0,
  flow: 1.0,
  smoothness: 0.6,      // 贝塞尔插值平滑度 (0 - 1)
  antiAlias: true,
  lineCap: 'round',     // round, butt, square
  lineJoin: 'round',    // round, bevel, miter
  fillTolerance: 30     // Flood Fill 容差 (0 - 100)
};
