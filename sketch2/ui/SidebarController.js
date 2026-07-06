/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 左侧边栏与关卡控制系统 (Sidebar Controller)
 * AI Smart Stick-Figure Copying & Drawing Training System - Sidebar Module
 * ============================================================================
 * 负责左侧区域的全部交互功能：
 * 1. 关卡导航树：支持按三大训练阶段 (第一阶段单线/第二阶段漫画/第三阶段高级) 过滤。
 * 2. 实时搜索与关键词筛选、收藏夹独立筛出与最近练习轨迹记录。
 * 3. 折叠/展开动画与多段宽度自适应。
 * 4. 示例图区域上方和下方的辅助工具栏：缩放、复位、网格开关、中线开关、翻转镜像与透明度滑块。
 */

import { LEVELS } from '../config/levels.js';
import { STAGES, EVENTS } from '../config/constants.js';
import { state } from '../core/State.js';
import { eventBus } from '../core/EventBus.js';
import { $, $$, createElement, showToast } from '../utils/dom.js';

export class SidebarController {
  constructor(canvasEngine) {
    this.canvasEngine = canvasEngine;
    this.currentTab = 1; // 1:第一阶段; 2:第二阶段; 3:第三阶段; 'fav':我的收藏
    this.searchQuery = '';
    this.init();
  }

  init() {
    this.bindEvents();
    this.renderLevelList();

    // 监听全局关卡完成与状态变化，实时刷新关卡卡片星级
    eventBus.on(EVENTS.LEVEL_COMPLETE, () => this.renderLevelList());
    eventBus.on(EVENTS.LEVEL_FAVORITE_TOGGLE, () => this.renderLevelList());
    eventBus.on(EVENTS.LEVEL_SELECT, ({ levelId }) => {
      this.highlightActiveLevel(levelId);
    });
  }

  bindEvents() {
    // 1. 折叠/展开侧边栏按钮
    const toggleBtn = $('#btn-toggle-sidebar');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const sidebar = $('#left-sidebar');
        if (sidebar) {
          sidebar.classList.toggle('collapsed');
          const isCollapsed = sidebar.classList.contains('collapsed');
          toggleBtn.innerHTML = isCollapsed ? '▶' : '◀';
          toggleBtn.title = isCollapsed ? '展开关卡列表' : '折叠关卡列表';
          
          // 侧边栏折叠后触发画布引擎自适应视口宽度
          setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
          }, 300);
        }
      });
    }

    // 2. 阶段选项卡切换 (Tabs)
    $$('.stage-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        $$('.stage-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tabVal = btn.dataset.tab;
        this.currentTab = tabVal === 'fav' ? 'fav' : parseInt(tabVal);
        this.renderLevelList();
      });
    });

    // 3. 搜索框输入过滤
    const searchInput = $('#level-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderLevelList();
      });
    }

    // 4. 示例区域视口控制器（缩放、网格、透明度）
    const btnExZoomIn = $('#ex-btn-zoomin');
    if (btnExZoomIn) btnExZoomIn.addEventListener('click', () => {
      this.canvasEngine.exampleViewport.zoomBy(0.2);
      this.canvasEngine.renderExample();
    });

    const btnExZoomOut = $('#ex-btn-zoomout');
    if (btnExZoomOut) btnExZoomOut.addEventListener('click', () => {
      this.canvasEngine.exampleViewport.zoomBy(-0.2);
      this.canvasEngine.renderExample();
    });

    const btnExReset = $('#ex-btn-reset');
    if (btnExReset) btnExReset.addEventListener('click', () => {
      this.canvasEngine.exampleViewport.reset();
      this.canvasEngine.renderExample();
      showToast('示例视口已复位中点与原始尺寸', 'info', 1200);
    });

    // 网格与参考线开关
    const chkGrid = $('#chk-ex-grid');
    if (chkGrid) {
      chkGrid.checked = state.get('example.showGrid');
      chkGrid.addEventListener('change', (e) => {
        state.set('example.showGrid', e.target.checked);
      });
    }

    const chkRef = $('#chk-ex-ref');
    if (chkRef) {
      chkRef.checked = state.get('example.showRefLines');
      chkRef.addEventListener('change', (e) => {
        state.set('example.showRefLines', e.target.checked);
      });
    }

    // 水平翻转镜像
    const btnMirror = $('#ex-btn-mirror');
    if (btnMirror) {
      btnMirror.addEventListener('click', () => {
        const cur = state.get('example.mirrorX');
        state.set('example.mirrorX', !cur, true);
        this.canvasEngine.exampleViewport.mirrorX = !cur;
        this.canvasEngine.renderExample();
        btnMirror.classList.toggle('active', !cur);
        showToast(!cur ? '示例图已开启左右水平镜像' : '镜像已恢复正常', 'info', 1500);
      });
    }

    // 示例图不透明度滑块
    const sliderOp = $('#ex-opacity-slider');
    const valOp = $('#ex-opacity-val');
    if (sliderOp) {
      sliderOp.value = 100;
      sliderOp.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) / 100;
        state.set('example.opacity', val, true);
        if (valOp) valOp.textContent = `${e.target.value}%`;
        this.canvasEngine.renderExample();
      });
    }

    // 透写参考水印底图开关 (将示例图淡入右侧用户绘画区底层)
    const chkWatermark = $('#chk-trace-watermark');
    if (chkWatermark) {
      chkWatermark.addEventListener('change', (e) => {
        const refLayer = this.canvasEngine.layerManager.getLayer('reference');
        if (refLayer) {
          refLayer.visible = e.target.checked;
          this.canvasEngine.renderDrawing();
          showToast(e.target.checked ? '已开启右侧画板透写临摹水印' : '透写水印已关闭', 'info', 1500);
        }
      });
    }
  }

  /**
   * 筛选并渲染关卡卡片列表
   */
  renderLevelList() {
    const container = $('#level-list-container');
    if (!container) return;
    container.innerHTML = '';

    const favSet = state.get('favorites');
    const completedMap = state.get('completedLevels');
    const curLevelId = state.get('currentLevelId');

    // 过滤关卡数据
    let filtered = LEVELS.filter(level => {
      // 1. 选项卡过滤
      if (this.currentTab === 'fav') {
        if (!favSet.has(level.id)) return false;
      } else {
        if (level.stage !== this.currentTab) return false;
      }

      // 2. 关键词搜索过滤
      if (this.searchQuery) {
        const matchTitle = level.title.toLowerCase().includes(this.searchQuery);
        const matchCat = level.category && level.category.toLowerCase().includes(this.searchQuery);
        const matchTags = level.tags && level.tags.some(t => t.toLowerCase().includes(this.searchQuery));
        if (!matchTitle && !matchCat && !matchTags) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      container.appendChild(createElement('div', 'empty-state', {}, '没有找到相匹配的训练关卡，换个关键词或分类试试吧～'));
      return;
    }

    // 创建关卡卡片
    filtered.forEach(level => {
      const isFav = favSet.has(level.id);
      const completion = completedMap.get(level.id);
      const isCurrent = level.id === curLevelId;

      const card = createElement('div', ['level-card', isCurrent ? 'active' : ''], {
        'data-level-id': level.id,
        onclick: () => {
          state.set('currentLevelId', level.id);
        }
      });

      // 1. 关卡星级难度
      const diffStars = '★'.repeat(level.difficulty) + '☆'.repeat(5 - level.difficulty);

      // 2. 卡片内部布局
      const header = createElement('div', 'level-card-header', {}, [
        createElement('span', 'level-num-badge', {}, `关卡 #${level.id}`),
        createElement('span', 'level-diff-stars', { title: `难度等级 ${level.difficulty}` }, diffStars)
      ]);

      const body = createElement('div', 'level-card-body', {}, [
        createElement('h4', 'level-card-title', {}, level.title),
        createElement('p', 'level-card-desc', {}, level.desc || '精彩关卡等你挑战')
      ]);

      // 标签区域
      const tagsEl = createElement('div', 'level-tags-row', {}, (level.tags || []).map(t => 
        createElement('span', 'level-tag', {}, `#${t}`)
      ));

      // 底部工具与成绩反馈栏
      const footer = createElement('div', 'level-card-footer');
      
      // 成绩展示或提示
      if (completion && completion.stars) {
        const myStars = '★'.repeat(completion.stars);
        footer.appendChild(createElement('span', 'level-score-badge', { title: `总分 ${completion.totalScore}` }, [
          `得分: ${completion.totalScore} `,
          createElement('span', 'star-gold', {}, myStars)
        ]));
      } else {
        footer.appendChild(createElement('span', 'level-unplayed', {}, '⏳ 未完成挑'));
      }

      // 收藏心形按钮
      const favBtn = createElement('button', ['btn-fav', isFav ? 'active' : ''], {
        title: isFav ? '取消收藏' : '加入收藏',
        onclick: (e) => {
          e.stopPropagation(); // 阻止卡片点击触发关卡选择
          state.toggleFavoriteLevel(level.id);
        }
      }, isFav ? '❤️' : '🤍');

      footer.appendChild(favBtn);

      card.append(header, body, tagsEl, footer);
      container.appendChild(card);
    });
  }

  /**
   * 高亮当前激活的关卡卡片
   */
  highlightActiveLevel(levelId) {
    $$('.level-card').forEach(c => {
      if (parseInt(c.dataset.levelId) === levelId) {
        c.classList.add('active');
        c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        c.classList.remove('active');
      }
    });
  }
}
