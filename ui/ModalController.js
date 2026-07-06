/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 模态框与弹窗系统控制器 (Modal Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Modal Module
 * ============================================================================
 * 统一管理全系统所有毛玻璃 (Glassmorphism) 浮层模态框的展开、收起与数据渲染：
 * 1. AI 评分评估报告弹窗 (Scoring Report Modal): 展示星级评定、四维能力雷达拆解、
 *    名师建议指导、一键导出海报以及“挑战下一关”快捷跳转。
 * 2. 纸张临摹拍照扫描模态框 (Paper Camera Modal): 呼叫硬件摄像头取景流，
 *    提供实时对准网格引导线，触发自动去折痕透视拉正并比对评分。
 * 3. 关卡详情与帮助说明模态框。
 */

import { EVENTS } from '../config/constants.js';
import { eventBus } from '../core/EventBus.js';
import { state } from '../core/State.js';
import { ExportManager } from '../export/ExportManager.js';
import { $, $$, showToast } from '../utils/dom.js';

export class ModalController {
  constructor(canvasEngine, cameraManager) {
    this.canvasEngine = canvasEngine;
    this.cameraManager = cameraManager;
    this.currentScoreResult = null;
    this.init();
  }

  init() {
    this.bindCloseButtons();
    this.bindScoringReportActions();
    this.bindCameraActions();

    // 订阅事件：评分完成自动打开报告弹窗
    eventBus.on(EVENTS.SCORE_COMPLETE, (scoreResult) => {
      this.currentScoreResult = scoreResult;
      this.renderScoringReport(scoreResult);
      this.openModal('modal-scoring-report');
    });

    // 订阅事件：通用模态框打开指令
    eventBus.on(EVENTS.MODAL_OPEN, ({ modalId }) => {
      if (modalId === 'modal-paper-camera') {
        this.startCameraPreview();
      }
      this.openModal(modalId);
    });
  }

  openModal(modalId) {
    const modal = $(`#${modalId}`);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      eventBus.emit(EVENTS.MODAL_OPEN, { modalId, status: 'opened' });
    }
  }

  closeModal(modalId) {
    const modal = $(`#${modalId}`);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      if (modalId === 'modal-paper-camera') {
        this.cameraManager.stopCamera();
      }
      eventBus.emit(EVENTS.MODAL_CLOSE, { modalId });
    }
  }

  bindCloseButtons() {
    $$('.modal-overlay, .btn-close-modal').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target === el) {
          const modal = el.closest('.modal-container');
          if (modal) this.closeModal(modal.id);
        }
      });
    });
  }

  /**
   * 渲染 AI 智能评分评估报告数据
   */
  renderScoringReport(res) {
    // 1. 关卡标题与星级
    const titleEl = $('#report-level-title');
    if (titleEl) titleEl.textContent = `关卡 #${res.levelId} : ${res.levelTitle}`;

    const starsEl = $('#report-stars-box');
    if (starsEl) {
      const gold = '★'.repeat(res.stars);
      const grey = '☆'.repeat(5 - res.stars);
      starsEl.innerHTML = `<span class="star-gold">${gold}</span><span class="star-grey">${grey}</span>`;
    }

    // 2. 巨幅总分
    const scoreEl = $('#report-total-score-val');
    if (scoreEl) scoreEl.textContent = `${res.totalScore}`;

    // 3. 维度分项
    const { lineScore, structureScore, colorScore, completionRate } = res.breakdown;
    const lEl = $('#report-metric-line'); if (lEl) lEl.textContent = `${lineScore}分`;
    const sEl = $('#report-metric-structure'); if (sEl) sEl.textContent = `${structureScore}分`;
    const cEl = $('#report-metric-color'); if (cEl) cEl.textContent = `${colorScore}分`;
    const pEl = $('#report-metric-completion'); if (pEl) pEl.textContent = `${completionRate}%`;

    // 4. 练习耗时
    const timeEl = $('#report-time-spent');
    if (timeEl) timeEl.textContent = `练习用时: ${res.timeSpent} 秒`;

    // 5. 导师建议列表
    const advList = $('#report-suggestions-list');
    if (advList) {
      advList.innerHTML = '';
      (res.suggestions || []).forEach(text => {
        const li = document.createElement('li');
        li.className = 'suggestion-item';
        li.innerHTML = `💡 ${text}`;
        advList.appendChild(li);
      });
    }

    // 6. 自动将热力图标注提示渲染出来
    const annoHint = $('#report-heatmap-hint');
    if (annoHint) {
      annoHint.style.display = res.totalScore < 88 ? 'block' : 'none';
    }
  }

  /**
   * 绑定报告弹窗按钮事件（导出海报、拼图、再练一次、下一关）
   */
  bindScoringReportActions() {
    // 导出评分海报
    const btnExpReport = $('#btn-export-score-report');
    if (btnExpReport) {
      btnExpReport.addEventListener('click', () => {
        if (this.currentScoreResult) {
          ExportManager.exportScoreReportPNG(this.currentScoreResult, this.canvasEngine);
        }
      });
    }

    // 导出对比拼图
    const btnExpGrid = $('#btn-export-comparison-grid');
    if (btnExpGrid) {
      btnExpGrid.addEventListener('click', () => {
        if (this.currentScoreResult) {
          ExportManager.exportComparisonGrid(this.canvasEngine, this.currentScoreResult.levelId);
        }
      });
    }

    // 再试一次 (清空画板重练当前关卡)
    const btnRetry = $('#btn-report-retry');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        this.closeModal('modal-scoring-report');
        this.canvasEngine.clearDrawingCanvas();
        showToast('已清空画板，开始重新练习吧，加油！', 'info', 1500);
      });
    }

    // 挑战下一关
    const btnNext = $('#btn-report-next-level');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        this.closeModal('modal-scoring-report');
        const curId = state.get('currentLevelId') || 1;
        const nextId = Math.min(30, curId + 1);
        if (nextId === curId && curId === 30) {
          showToast('太不可思议了！你已经完成了全系统所有30关的挑战！真是一位艺术大师！', 'success', 4000);
        } else {
          state.set('currentLevelId', nextId);
        }
      });
    }
  }

  /**
   * 绑定纸张拍照扫描模态框交互
   */
  async startCameraPreview() {
    const videoEl = $('#camera-video-preview');
    if (videoEl) {
      this.cameraManager.setVideoElement(videoEl);
    }
    await this.cameraManager.startCamera();
  }

  bindCameraActions() {
    // 点击拍照扫描并比对
    const btnCapture = $('#btn-camera-capture');
    if (btnCapture) {
      btnCapture.addEventListener('click', () => {
        this.closeModal('modal-paper-camera');
        this.cameraManager.captureAndProcess();
      });
    }
  }
}
