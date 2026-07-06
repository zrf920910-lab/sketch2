/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - DOM 辅助操作与 UI 工具库 (DOM & UI Utilities)
 * AI Smart Stick-Figure Copying & Drawing Training System - DOM Module
 * ============================================================================
 * 封装常用元素查询、动态 DOM 树创建、毛玻璃(Glassmorphism)全局 Toast 消息提示弹窗、
 * Canvas 文件下载触发与模态框展开动画控制。
 */

import { EVENTS } from '../config/constants.js';
import { eventBus } from '../core/EventBus.js';

export const $ = (selector, parent = document) => parent.querySelector(selector);
export const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

/**
 * 快捷创建 DOM 元素并设置属性与子元素
 * @param {string} tag 标签名称例如 'div', 'button'
 * @param {string|Array<string>} [className] 样式类名
 * @param {Object} [attributes] 属性键值对例如 { id: 'btn', title: '点击' }
 * @param {Array<HTMLElement|string>} [children] 子节点或文本内容
 */
export function createElement(tag, className, attributes = {}, children = []) {
  const el = document.createElement(tag);
  if (className) {
    if (Array.isArray(className)) {
      el.classList.add(...className);
    } else {
      el.className = className;
    }
  }
  
  for (const [key, val] of Object.entries(attributes)) {
    if (key.startsWith('on') && typeof val === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (key === 'style' && typeof val === 'object') {
      Object.assign(el.style, val);
    } else if (key === 'innerHTML') {
      el.innerHTML = val;
    } else {
      el.setAttribute(key, val);
    }
  }

  if (Array.isArray(children)) {
    children.forEach(child => {
      if (typeof child === 'string' || typeof child === 'number') {
        el.appendChild(document.createTextNode(child));
      } else if (child instanceof Node) {
        el.appendChild(child);
      }
    });
  } else if (typeof children === 'string') {
    el.textContent = children;
  }

  return el;
}

/**
 * 触发全局 Apple Human Interface 风格 Toast 提示弹窗
 * @param {string} message 提示文案
 * @param {string} [type='info'] 'info' | 'success' | 'warning' | 'error'
 * @param {number} [duration=3000] 停留毫秒数
 */
export function showToast(message, type = 'info', duration = 3000) {
  let container = $('#ai-toast-container');
  if (!container) {
    container = createElement('div', 'toast-container', { id: 'ai-toast-container' });
    document.body.appendChild(container);
  }

  const icons = {
    info: '💡',
    success: '✅',
    warning: '⚠️',
    error: '❌'
  };

  const toast = createElement('div', ['toast-item', `toast-${type}`], {}, [
    createElement('span', 'toast-icon', {}, icons[type] || '💡'),
    createElement('span', 'toast-msg', {}, message)
  ]);

  container.appendChild(toast);

  // 触发 CSS 进入过渡
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => {
      if (toast.parentNode === container) {
        container.removeChild(toast);
      }
    });
  }, duration);
}

/**
 * 触发浏览器本地下载 Blob 或 DataURL
 * @param {string|Blob} content DataURL 字符串或 Blob 对象
 * @param {string} filename 保存的文件名
 */
export function downloadFile(content, filename = 'artwork.png') {
  const link = document.createElement('a');
  link.download = filename;
  if (content instanceof Blob) {
    link.href = URL.createObjectURL(content);
  } else {
    link.href = content;
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (content instanceof Blob) {
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }
}
