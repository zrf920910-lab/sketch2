/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 摄像头硬件调用与管理模块 (Camera Manager)
 * AI Smart Stick-Figure Copying & Drawing Training System - Camera Module
 * ============================================================================
 * 封装 HTML5 MediaDevices Camera API，负责开启手机/电脑环境摄像头 (优先呼叫后置主摄)，
 * 处理视频流渲染、快照截取；并内置极度人性的“模拟纸张拍照演示(Simulated Paper Photo)”
 * 备用机制，确保在桌面端或没有摄像头权限的浏览器预览环境下也能完美测试纸张临摹模式！
 */

import { EVENTS } from '../config/constants.js';
import { eventBus } from '../core/EventBus.js';
import { PerspectiveCorrector } from './PerspectiveCorrector.js';
import { showToast } from '../utils/dom.js';
import { state } from '../core/State.js';
import { LEVELS } from '../config/levels.js';

export class CameraManager {
  constructor(canvasEngine, scoringEngine) {
    this.canvasEngine = canvasEngine;
    this.scoringEngine = scoringEngine;
    this.videoEl = null;
    this.stream = null;
    this.isCameraOpen = false;
  }

  /**
   * 初始化视频元素挂载
   */
  setVideoElement(videoElement) {
    this.videoEl = videoElement;
  }

  /**
   * 启动摄像头硬件流
   */
  async startCamera() {
    if (this.isCameraOpen) return true;
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.warn('[CameraManager] 浏览器不支持 MediaDevices API，将切换为模拟纸张扫描模式');
      return false;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' }, // 优先手机后置摄像头
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      if (this.videoEl) {
        this.videoEl.srcObject = this.stream;
        await this.videoEl.play();
      }
      this.isCameraOpen = true;
      eventBus.emit(EVENTS.CAMERA_OPEN, { status: 'success' });
      return true;
    } catch (err) {
      console.warn('[CameraManager] 无法调用硬件摄像头权限:', err);
      showToast('硬件摄像头不可用或权限受限，已为你切换至纸张拍照模拟演示模式！', 'warning', 4000);
      eventBus.emit(EVENTS.CAMERA_OPEN, { status: 'simulated' });
      return false;
    }
  }

  /**
   * 关闭释放摄像头硬件
   */
  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
    }
    this.isCameraOpen = false;
  }

  /**
   * 截取摄像头画面（或模拟照片），执行透视拉正与白平衡处理后送往 AI 评分
   */
  async captureAndProcess() {
    showToast('正在识别纸张边缘与透视拉正中...', 'info', 2000);
    let rawCanvas;

    if (this.isCameraOpen && this.videoEl && this.videoEl.readyState >= 2) {
      // 真实硬件拍照
      rawCanvas = document.createElement('canvas');
      rawCanvas.width = this.videoEl.videoWidth || 800;
      rawCanvas.height = this.videoEl.videoHeight || 800;
      const ctx = rawCanvas.getContext('2d');
      ctx.drawImage(this.videoEl, 0, 0, rawCanvas.width, rawCanvas.height);
    } else {
      // 模拟纸张临摹拍摄：根据当前关卡生成一副带有轻微倾斜角度、纸张纹理与阴影的手绘图
      rawCanvas = this.generateSimulatedPaperPhoto();
    }

    // 执行计算机视觉处理算法：纸张裁切、透视拉正、白平衡去阴影
    const processedCanvas = PerspectiveCorrector.processPaperImage(rawCanvas, this.canvasEngine.width, this.canvasEngine.height);

    // 将处理好的数字线稿载入主绘制图层中
    const drawLayer = this.canvasEngine.layerManager.getLayer('drawing');
    if (drawLayer) {
      drawLayer.ctx.clearRect(0, 0, this.canvasEngine.width, this.canvasEngine.height);
      drawLayer.ctx.drawImage(processedCanvas, 0, 0);
    }
    this.canvasEngine.renderDrawing();
    
    // 关闭摄像流弹窗并直接自动触发 AI 智能评分
    this.stopCamera();
    eventBus.emit(EVENTS.PAPER_PROCESS_COMPLETE, { success: true });
    
    setTimeout(() => {
      this.scoringEngine.runEvaluation();
    }, 500);
  }

  /**
   * 生成逼真的模拟纸张手绘扫描照片 (用于浏览器桌面测试)
   */
  generateSimulatedPaperPhoto() {
    const w = 800, h = 800;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');

    // 1. 模拟灰色背景与真实白纸区域 (带有倾斜角与环境阴影)
    ctx.fillStyle = '#C8C8CC';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetX = 10;
    ctx.shadowOffsetY = 15;

    // 白纸本体
    ctx.fillStyle = '#FAF9F6';
    ctx.beginPath();
    ctx.moveTo(35, 30);
    ctx.lineTo(765, 45);
    ctx.lineTo(750, 760);
    ctx.lineTo(45, 750);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. 在白纸内部绘制当前关卡的手绘模拟稿 (加入轻微手抖或者比例变化)
    const levelId = state.get('currentLevelId');
    const level = LEVELS.find(l => l.id === levelId) || LEVELS[0];

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(0.02); // 轻微倾斜
    ctx.translate(-w / 2, -h / 2);
    
    // 改变一点线条颜色为真实验笔灰黑或深蓝
    ctx.strokeStyle = '#23232A';
    if (level && typeof level.render === 'function') {
      level.render(ctx, w, h);
    }
    ctx.restore();

    return canvas;
  }
}
