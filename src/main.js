/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 主程序运行入口 (Main Entry)
 * AI Smart Stick-Figure Copying & Drawing Training System - Main Script
 * ============================================================================
 * 引入并启动系统主处理架构引擎。严格遵照大型企业级工程标准开发。
 */

import { app } from './core/App.js';

// 页面 DOM 构建完毕后立刻执行系统挂载
document.addEventListener('DOMContentLoaded', () => {
  app.bootstrap();
});

// 支持 HMR (热更新) 与异常监测
window.addEventListener('error', (event) => {
  console.error('[全局异常监测]', event.error || event.message);
});
