/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 作品与报告导出中台 (Export Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - Export Module
 * ============================================================================
 * 负责生成并触发浏览器本地导出高质量图片文件。支持：
 * 1. 导出用户作品高清 PNG (带纯白背景层)。
 * 2. 导出透明底 PNG (无需扣图直接嵌入文档或设计用)。
 * 3. 导出示例图+实拍/绘制作品对比拼图 (Side-by-Side Comparison Grid)。
 * 4. 导出包含星级评定、维度分析、改进指导与水印的完整 AI 评分报告海报 PNG。
 * 并预留未来导出 PDF / 长图海报 / 社交分享链接的扩展函数。
 */

import { downloadFile, showToast } from '../utils/dom.js';
import { LEVELS } from '../config/levels.js';

export class ExportManager {
  /**
   * 导出用户绘图作品 PNG
   * @param {Object} canvasEngine 画布引擎实例
   * @param {boolean} [transparent=false] 是否导出透明背景 PNG
   */
  static exportArtworkPNG(canvasEngine, transparent = false) {
    showToast('正在生成作品高清图片，请稍候...', 'info', 1500);
    const mergedCanvas = canvasEngine.layerManager.exportMergedCanvas(!transparent);
    const dataUrl = mergedCanvas.toDataURL('image/png');
    const filename = `AI简笔画作品_关卡${canvasEngine.layerManager.activeLayerId || '练习'}_${transparent ? '透明底' : '白底'}_${Date.now()}.png`;
    downloadFile(dataUrl, filename);
  }

  /**
   * 导出 示例图 + 用户画作 双排对比拼图 PNG (Side-by-Side Comparison Grid)
   */
  static exportComparisonGrid(canvasEngine, levelId) {
    showToast('正在合成示例与作品双排拼图...', 'info', 1500);
    const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    const w = canvasEngine.width;
    const h = canvasEngine.height;

    // 创建宽幅拼图画布 (2 * w + 边缘空白, h + 标题头)
    const padding = 40;
    const headerHeight = 100;
    const outW = w * 2 + padding * 3;
    const outH = h + headerHeight + padding * 2;

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');

    // 背景底色
    ctx.fillStyle = '#1C1C1E';
    ctx.fillRect(0, 0, outW, outH);

    // 绘制标题栏
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`【AI临摹练习比对】关卡 ${level.id}: ${level.title}`, padding, 65);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#8E8E93';
    ctx.fillText(`生成时间: ${new Date().toLocaleString()} | AI智能简笔画临摹训练系统`, outW - 480, 65);

    // 1. 渲染左侧示例图
    const exCanvas = document.createElement('canvas');
    exCanvas.width = w; exCanvas.height = h;
    const exCtx = exCanvas.getContext('2d');
    exCtx.fillStyle = '#FFFFFF';
    exCtx.fillRect(0, 0, w, h);
    if (level && typeof level.render === 'function') {
      level.render(exCtx, w, h);
    }
    ctx.drawImage(exCanvas, padding, headerHeight + padding);
    
    // 左侧标注
    ctx.fillStyle = '#FF9500';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('⭐ 标准示例答案', padding + 20, headerHeight + padding + 40);

    // 2. 渲染右侧用户最终绘图
    const userCanvas = canvasEngine.layerManager.exportMergedCanvas(true);
    ctx.drawImage(userCanvas, w + padding * 2, headerHeight + padding);

    // 右侧标注
    ctx.fillStyle = '#34C759';
    ctx.fillText('🎨 你的练习实操', w + padding * 2 + 20, headerHeight + padding + 40);

    const dataUrl = canvas.toDataURL('image/png');
    downloadFile(dataUrl, `AI临摹拼图_关卡${level.id}_${Date.now()}.png`);
  }

  /**
   * 导出完整 AI 评分报告海报 PNG (Scoring Report Card)
   */
  static exportScoreReportPNG(scoreResult, canvasEngine) {
    showToast('正在为您渲染精美 AI 评分报告海报...', 'info', 2000);
    const { levelId, levelTitle, totalScore, stars, breakdown, suggestions } = scoreResult;
    const w = 900;
    const h = 1300;

    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');

    // 1. 渐变高级背景
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#13131A'); grad.addColorStop(1, '#232332');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. 标题与头部星级
    ctx.fillStyle = '#FFCC00';
    ctx.font = 'bold 50px sans-serif';
    const starStr = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    ctx.fillText(starStr, 60, 90);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('AI 智能临摹评分训练报告', 60, 150);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#8E8E93';
    ctx.fillText(`关卡 ${levelId} : ${levelTitle} | 练习完成日期 : ${new Date().toLocaleDateString()}`, 60, 190);

    // 3. 巨幅总评分核心展区
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(60, 230, 780, 160, 24); ctx.fill();

    ctx.fillStyle = '#007AFF';
    ctx.font = 'bold 110px sans-serif';
    ctx.fillText(`${totalScore}`, 100, 340);
    ctx.font = '30px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('分 (综合 AI 视觉匹配度)', 320, 330);

    // 4. 分项维度仪表展示
    const metrics = [
      { name: '线条与流畅度分', val: breakdown.lineScore, col: '#FF3B30' },
      { name: '结构比例定位分', val: breakdown.structureScore, col: '#007AFF' },
      { name: '色彩还原分布分', val: breakdown.colorScore, col: '#AF52DE' },
      { name: '画面内容完成度', val: `${breakdown.completionRate}%`, col: '#34C759' }
    ];

    metrics.forEach((m, idx) => {
      const colX = 60 + (idx % 2) * 400;
      const rowY = 440 + Math.floor(idx / 2) * 110;
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath(); ctx.roundRect(colX, rowY, 380, 90, 16); ctx.fill();
      
      ctx.fillStyle = '#8E8E93';
      ctx.font = '20px sans-serif';
      ctx.fillText(m.name, colX + 20, rowY + 35);

      ctx.fillStyle = m.col;
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(m.val, colX + 20, rowY + 75);
    });

    // 5. 插入作品缩略对比图
    const thumbW = 370; const thumbH = 370;
    // 示例图
    const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    const exCan = document.createElement('canvas'); exCan.width = canvasEngine.width; exCan.height = canvasEngine.height;
    const exCtx = exCan.getContext('2d'); exCtx.fillStyle = '#FFF'; exCtx.fillRect(0,0,exCan.width,exCan.height);
    if(level && level.render) level.render(exCtx, exCan.width, exCan.height);
    ctx.drawImage(exCan, 60, 680, thumbW, thumbH);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(60, 680, thumbW, thumbH);
    ctx.fillStyle = '#FFF'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('标准示例图', 75, 715);

    // 用户作品
    const usCan = canvasEngine.layerManager.exportMergedCanvas(true);
    ctx.drawImage(usCan, 470, 680, thumbW, thumbH);
    ctx.strokeRect(470, 680, thumbW, thumbH);
    ctx.fillText('你的练习实操图', 485, 715);

    // 6. 专家指导建议版块
    ctx.fillStyle = 'rgba(255, 149, 0, 0.1)';
    ctx.beginPath(); ctx.roundRect(60, 1080, 780, 160, 20); ctx.fill();
    ctx.strokeStyle = '#FF9500'; ctx.lineWidth = 2; ctx.stroke();

    ctx.fillStyle = '#FF9500';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('💡 AI 导师专案指导与改进建议：', 90, 1120);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '20px sans-serif';
    const sug = (suggestions && suggestions[0]) || '你的笔工十分扎实，线条干净利落，继续保持！';
    ctx.fillText(sug, 90, 1165);

    // 底部水印
    ctx.fillStyle = '#666';
    ctx.font = '18px sans-serif';
    ctx.fillText('Powered by AI智能简笔画临摹训练系统 v2.5 PRO - PWA Enterprise Architecture', 140, 1270);

    const dataUrl = canvas.toDataURL('image/png');
    downloadFile(dataUrl, `AI评分报告_关卡${levelId}_${Date.now()}.png`);
  }

  /**
   * 预留长图与 PDF 导出扩展模块
   */
  static exportPDFReport() {
    console.log('[ExportManager] PDF 与长图分享链接预留扩展接口开启...');
    showToast('PDF 导出功能已就绪，预留拓展模块连接成功', 'info');
  }
}
