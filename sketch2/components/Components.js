/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 独立可复用通用 UI 组件库 (UI Components)
 * AI Smart Stick-Figure Copying & Drawing Training System - Components Module
 * ============================================================================
 * 提供系统中通用的定制化 UI 交互组件：
 * 1. 定制化数值参数滑块控件 (Custom Slider with Tooltip Feedback)。
 * 2. 五星评分徽章渲染组件 (Star Rating Renderer)。
 * 3. 模态框加载中状态指示器 (Loading Spinner Indicator)。
 */

import { createElement } from '../utils/dom.js';

export class UIComponents {
  /**
   * 构造渲染五星星级 HTML 结构
   * @param {number} stars 1 ~ 5
   * @param {boolean} [showText=true] 是否右侧附带文案
   */
  static renderStarBadge(stars, showText = true) {
    const goldCount = Math.max(1, Math.min(5, Math.round(stars)));
    const greyCount = 5 - goldCount;
    const goldStr = '★'.repeat(goldCount);
    const greyStr = '☆'.repeat(greyCount);

    const container = createElement('span', 'star-rating-box', {}, [
      createElement('span', 'star-gold', {}, goldStr),
      createElement('span', 'star-grey', {}, greyStr)
    ]);

    if (showText) {
      const texts = ['有待提高', '继续加油', '良好合格', '优秀进阶', '大师巅峰'];
      container.appendChild(createElement('span', 'star-text-label', {}, ` (${texts[goldCount - 1]})`));
    }

    return container;
  }

  /**
   * 构造通用定制化滑块行组件
   */
  static createSliderRow(label, min, max, step, initialValue, onChange) {
    const valSpan = createElement('span', 'slider-val-badge', {}, `${initialValue}`);
    
    const slider = createElement('input', 'custom-range-slider', {
      type: 'range',
      min: `${min}`,
      max: `${max}`,
      step: `${step}`,
      value: `${initialValue}`,
      oninput: (e) => {
        valSpan.textContent = e.target.value;
        if (typeof onChange === 'function') onChange(e.target.value, e);
      }
    });

    const row = createElement('div', 'slider-control-row', {}, [
      createElement('label', 'slider-label', {}, label),
      slider,
      valSpan
    ]);

    return { row, slider, valSpan };
  }
}
