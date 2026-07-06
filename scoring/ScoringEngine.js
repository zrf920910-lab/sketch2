/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - AI 评分引擎主控与调度中心 (Scoring Engine)
 * AI Smart Stick-Figure Copying & Drawing Training System - Scoring Engine
 * ============================================================================
 * 统筹整个 AI 智能评分的计算调度流程：
 * 1. 采集并标准化用户最终画布与示例标准答案的像素矩阵数据。
 * 2. 调度执行多维度评估算法组（可结合 Web Worker 后台计算防止卡顿）。
 * 3. 统计加权综合总分并推导五颗星级评价 (★★★★★)。
 * 4. 自动生成热力图错误标示并回显于主画板 Annotation 标注层。
 * 5. 将评估报告持久化存入 IndexedDB 数据库并驱动 UI 展示评分报告弹窗。
 */

import { SYSTEM_CONFIG, EVENTS } from '../config/constants.js';
import { ScoringAlgorithms } from './Algorithms.js';
import { RecommendationEngine } from './RecommendationEngine.js';
import { dbManager } from '../storage/IndexedDBManager.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';
import { LEVELS } from '../config/levels.js';
import { showToast } from '../utils/dom.js';

export class ScoringEngine {
  constructor(canvasEngine) {
    this.canvasEngine = canvasEngine;
    this.isScoring = false;

    eventBus.on(EVENTS.SCORE_START, () => {
      this.runEvaluation();
    });
  }

  /**
   * 启动 AI 自动评分核心流程
   */
  async runEvaluation() {
    if (this.isScoring) return;
    this.isScoring = true;
    showToast('AI 正在全方位分析你的画作线条、结构与色彩...', 'info', 2000);

    const startTime = Date.now();
    const levelId = state.get('currentLevelId');
    const levelData = LEVELS.find(l => l.id === levelId) || LEVELS[0];

    try {
      // 1. 获取标准化尺寸的 Example ImageData 与 User ImageData
      const width = this.canvasEngine.width;
      const height = this.canvasEngine.height;

      // 临时画布渲染标准答案
      const exCanvas = document.createElement('canvas');
      exCanvas.width = width; exCanvas.height = height;
      const exCtx = exCanvas.getContext('2d');
      if (levelData && typeof levelData.render === 'function') {
        levelData.render(exCtx, width, height);
      }
      const exampleImgData = exCtx.getImageData(0, 0, width, height);

      // 获取用户实操绘制结果
      const userCanvas = this.canvasEngine.layerManager.exportMergedCanvas(false); // 排除白色底色
      const usCtx = userCanvas.getContext('2d');
      const userImgData = usCtx.getImageData(0, 0, width, height);

      // 2. 执行算法分析
      const lineRes = ScoringAlgorithms.evaluateLineSimilarity(exampleImgData, userImgData, width, height);
      const lineScore = lineRes.score;
      const structureScore = ScoringAlgorithms.evaluateStructureProportions(exampleImgData, userImgData, width, height);
      const colorScore = ScoringAlgorithms.evaluateColorSimilarity(exampleImgData, userImgData, width, height, levelData.targetColor);
      const completionRate = ScoringAlgorithms.evaluateCompletionRate(exampleImgData, userImgData, width, height);

      // 3. 加权综合计算总评分 (0 ~ 100)
      let totalScore = 0;
      if (levelData.stage === 1) {
        // 第一阶段主要侧重线条与基础结构
        totalScore = lineScore * 0.50 + structureScore * 0.40 + Math.min(100, completionRate) * 0.10;
      } else {
        // 第二、三阶段引入对颜色色彩与造型的综合考量
        totalScore = lineScore * 0.35 + structureScore * 0.35 + colorScore * 0.20 + Math.min(100, completionRate) * 0.10;
      }
      totalScore = Math.round(Math.min(100, Math.max(10, totalScore)) * 10) / 10;

      // 4. 计算星级与智能建议
      const stars = RecommendationEngine.calculateStars(totalScore);
      const suggestions = RecommendationEngine.generateAdvice({ lineScore, structureScore, colorScore, completionRate }, levelData);

      // 5. 渲染 AI 错误标注热力图层 (Annotation Layer)
      this.renderAnnotationHeatmap(lineRes.errorRegions);

      // 6. 构造最终评分报告对象
      const scoreResult = {
        levelId,
        levelTitle: levelData.title,
        stage: levelData.stage,
        totalScore,
        stars,
        timeSpent: Math.round((Date.now() - (state.get('practiceStartTime') || startTime)) / 1000),
        breakdown: {
          lineScore,
          structureScore,
          colorScore,
          completionRate
        },
        suggestions,
        timestamp: Date.now()
      };

      // 7. 持久化存储到 IndexedDB
      await dbManager.saveScoreRecord(levelId, scoreResult);
      // 保存高清作品快照，用于报告比对图与拼图导出
      const fullArtworkDataURL = this.canvasEngine.layerManager.exportMergedCanvas(true).toDataURL('image/png');
      await dbManager.saveArtwork(levelId, fullArtworkDataURL, { score: totalScore, stars });

      // 8. 更新全局状态并广播完成事件
      state.completeLevel(levelId, scoreResult);
      this.isScoring = false;
      
      eventBus.emit(EVENTS.SCORE_COMPLETE, scoreResult);

    } catch (error) {
      console.error('[ScoringEngine] AI评分计算异常:', error);
      showToast('AI评分遇到网络或内存计算异常，请稍候重试', 'error');
      this.isScoring = false;
    }
  }

  /**
   * 在 Annotation 图层上绘制局部误差热力图与红圈警示
   */
  renderAnnotationHeatmap(errorRegions) {
    const annoLayer = this.canvasEngine.layerManager.getLayer('annotation');
    if (!annoLayer || !errorRegions || errorRegions.length === 0) return;

    const ctx = annoLayer.ctx;
    ctx.clearRect(0, 0, this.canvasEngine.width, this.canvasEngine.height);

    errorRegions.forEach(reg => {
      if (reg.severity > 0.4) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 59, 48, 0.7)';
        ctx.fillStyle = 'rgba(255, 59, 48, 0.15)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(reg.x, reg.y, Math.max(15, reg.radius), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
  }
}
