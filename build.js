const fs = require('fs');
const path = require('path');

// 按照依赖顺序的文件列表
const jsFiles = [
  'config/constants.js',
  'utils/math.js',
  'utils/color.js',
  'utils/dom.js',
  'core/EventBus.js',
  'config/levels.js',
  'core/State.js',
  'storage/IndexedDBManager.js',
  'storage/LocalStorageManager.js',
  'canvas/LayerManager.js',
  'canvas/HistoryManager.js',
  'canvas/ViewportController.js',
  'tools/FreehandTools.js',
  'tools/ShapeTools.js',
  'tools/FillTool.js',
  'tools/ColorPickerTool.js',
  'tools/ToolManager.js',
  'canvas/CanvasEngine.js',
  'scoring/Algorithms.js',
  'scoring/RecommendationEngine.js',
  'scoring/ScoringEngine.js',
  'camera/PerspectiveCorrector.js',
  'camera/CameraManager.js',
  'export/ExportManager.js',
  'ui/ThemeController.js',
  'ui/SidebarController.js',
  'ui/ToolbarController.js',
  'ui/ColorPanelController.js',
  'ui/ModalController.js',
  'components/Components.js',
  'ui/UIController.js',
  'core/App.js',
  'main.js'
];

let bundledJs = '';

for (const file of jsFiles) {
  if (!fs.existsSync(file)) {
    console.error(`Missing file: ${file}`);
    process.exit(1);
  }
  let content = fs.readFileSync(file, 'utf8');

  // 移除所有 import 语句 (单行及多行)
  content = content.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '');
  
  // 替换动态 import('../export/ExportManager.js').then(...) 为 Promise.resolve({ ExportManager })
  content = content.replace(/import\(['"][^'"]+ExportManager\.js['"]\)/g, 'Promise.resolve({ ExportManager })');

  // 移除 export 关键字
  content = content.replace(/export\s+const\s+/g, 'const ');
  content = content.replace(/export\s+class\s+/g, 'class ');
  content = content.replace(/export\s+function\s+/g, 'function ');
  content = content.replace(/export\s+default\s+/g, '');

  bundledJs += `\n/* --- File: ${file} --- */\n` + content + '\n';
}

const cssContent = fs.readFileSync('styles/main.css', 'utf8');

const htmlTemplate = `<!DOCTYPE html>
<html lang="zh-CN" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>AI智能简笔画临摹训练系统 - 真实商业级大型PWA工程</title>
  <link rel="manifest" href="./pwa/manifest.json">
  <style>
${cssContent}
  </style>
</head>
<body>
  <!-- 1. 启动加载动画屏 -->
  <div id="app-loading-screen">
    <div class="loader-spinner"></div>
    <div style="font-size:16px; font-weight:bold; color:var(--text-primary);">正在加载 AI 智能简笔画临摹训练系统 v2.5 PRO...</div>
    <div style="font-size:12px; color:var(--text-secondary); margin-top:8px;">大型模块化 PWA 商业工程引擎初始化中</div>
  </div>

  <!-- 2. 主应用界面容器 -->
  <div id="app-container">
    <!-- 顶部导航条 -->
    <header id="top-header">
      <div class="header-left">
        <a href="javascript:void(0);" class="app-logo">
          <div class="logo-icon">🎨</div>
          <span>AI简笔画临摹训练系统</span>
          <span style="font-size:11px; background:rgba(0,122,255,0.2); color:var(--accent-color); padding:2px 6px; border-radius:10px;">PRO v2.5</span>
        </a>
        <div class="mode-switch-group">
          <button id="mode-btn-normal" class="mode-btn active" title="电子屏幕在线直接临摹">🖥️ 正常电子屏临摹</button>
          <button id="mode-btn-paper" class="mode-btn" title="真实白纸画完后调用摄像头识别评分">📸 纸张临摹拍照模式</button>
        </div>
      </div>

      <div class="header-center">
        <span style="font-size:13px; color:var(--text-secondary);">💡 提示：按住 <kbd style="background:var(--bg-input);padding:2px 6px;border-radius:4px;border:1px solid var(--border-color);">空格键</kbd> 拖动画布，<kbd style="background:var(--bg-input);padding:2px 6px;border-radius:4px;border:1px solid var(--border-color);">Ctrl+Z</kbd> 无限撤销</span>
      </div>

      <div class="header-right">
        <div style="display:flex; gap:6px;">
          <button id="btn-top-export-png" class="btn" title="导出带有白底的高清作品PNG">📥 导出PNG</button>
          <button id="btn-top-export-transparent" class="btn" title="导出透明底色的PNG，方便嵌入设计">📥 透明PNG</button>
          <button id="btn-top-export-grid" class="btn" title="导出示例图与作品左右比对的拼图">🖼️ 比对拼图</button>
        </div>
        <button id="btn-theme-toggle" class="btn" title="切换界面的深色/亮色模式">🌞 <span class="btn-text">亮色模式</span></button>
      </div>
    </header>

    <!-- 主体内容分栏 (左侧栏 + 左右大画布) -->
    <div id="main-body">
      <!-- 纸张临摹模式引导提示横幅 -->
      <div id="paper-mode-instruction-bar">
        <div>📸 <b>【纸张临摹模式已激活】</b> 步骤1: 仅观察左侧示例图 👉 步骤2: 在身边真实白纸上完成临摹 👉 步骤3: 点击右侧按钮开启摄像头扫描AI识别评分！</div>
        <button id="btn-take-paper-photo" class="btn btn-success" style="font-weight:bold; box-shadow:0 2px 10px rgba(0,0,0,0.3);">📷 立即拍照并AI评分</button>
      </div>

      <!-- 左侧关卡导航树 -->
      <aside id="left-sidebar">
        <div class="sidebar-header">
          <div class="search-box">
            <span class="search-icon">🔍</span>
            <input type="text" id="level-search-input" class="search-input" placeholder="搜索关卡、水果、人物、油画...">
          </div>
          <div class="stage-tabs">
            <button class="stage-tab-btn active" data-tab="1">阶段1:单线</button>
            <button class="stage-tab-btn" data-tab="2">阶段2:漫画</button>
            <button class="stage-tab-btn" data-tab="3">阶段3:高级</button>
            <button class="stage-tab-btn" data-tab="fav">❤️ 收藏</button>
          </div>
        </div>

        <!-- 关卡卡片列表容器 -->
        <div id="level-list-container"></div>

        <!-- 侧边栏展开折叠按钮 -->
        <button id="btn-toggle-sidebar" class="btn" style="position:absolute; right:-28px; top:16px; width:28px; height:36px; padding:0; justify-content:center; border-radius:0 8px 8px 0; z-index:100; border-left:none;" title="折叠/展开关卡列表">◀</button>
      </aside>

      <!-- 双画板网格区域 (左侧示例区 + 右侧绘图区) -->
      <main id="workspaces-grid">
        <!-- 左侧：示例区 -->
        <section class="workspace-panel">
          <div class="panel-topbar">
            <div class="panel-title">📖 临摹示例区 <span style="font-size:12px; font-weight:normal; color:var(--text-secondary);">(支持缩放拖拽与观察)</span></div>
            <div class="panel-controls-group">
              <button id="ex-btn-zoomin" class="btn btn-icon-only" title="放大示例图">➕</button>
              <button id="ex-btn-zoomout" class="btn btn-icon-only" title="缩小示例图">➖</button>
              <button id="ex-btn-reset" class="btn btn-icon-only" title="复位100%尺寸">🔄</button>
              <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;" title="开启/关闭辅助方格网格"><input type="checkbox" id="chk-ex-grid" checked> 网格</label>
              <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;" title="开启/关闭中心辅助参考线"><input type="checkbox" id="chk-ex-ref" checked> 中线</label>
              <button id="ex-btn-mirror" class="btn" style="padding:4px 8px; font-size:12px;" title="左右水平翻转镜像">↔️ 镜像</button>
              <div style="display:flex; align-items:center; gap:4px; font-size:12px;" title="示例图透明度">
                <span>👁️</span>
                <input type="range" id="ex-opacity-slider" min="10" max="100" value="100" style="width:60px;">
                <span id="ex-opacity-val">100%</span>
              </div>
            </div>
          </div>
          <div class="canvas-viewport">
            <canvas id="example-canvas"></canvas>
          </div>
        </section>

        <!-- 右侧：实操绘图区 -->
        <section class="workspace-panel">
          <div class="panel-topbar">
            <!-- 工具栏按钮组 -->
            <div id="drawing-tools-bar">
              <button class="tool-item-btn active" data-tool="pen" title="钢笔 (Pen) - 匀称实线抗锯齿">🖋️</button>
              <button class="tool-item-btn" data-tool="pencil" title="铅笔 (Pencil) - 细腻硬边草拟">✏️</button>
              <button class="tool-item-btn" data-tool="marker" title="马克笔 (Marker) - 半透明平头叠加">🖍️</button>
              <button class="tool-item-btn" data-tool="brush" title="毛笔 (Brush) - 模拟速度笔压与两端细出锋">🖌️</button>
              <button class="tool-item-btn" data-tool="watercolor" title="水彩笔 (Watercolor) - 边缘羽化与渐变渲染">🎨</button>
              <button class="tool-item-btn" data-tool="airbrush" title="喷枪 (Airbrush) - 径向雾化喷涂">💨</button>
              <button class="tool-item-btn" data-tool="橡皮擦" title="橡皮擦 (Eraser - 快捷键E)">🧽</button>
              <div style="width:1px; height:20px; background:var(--border-color); margin:0 4px;"></div>
              <button class="tool-item-btn" data-tool="line" title="直线工具 (Line)">📏</button>
              <button class="tool-item-btn" data-tool="rectangle" title="矩形 (Rectangle)">▭</button>
              <button class="tool-item-btn" data-tool="circle" title="圆形/椭圆 (Circle)">◯</button>
              <button class="tool-item-btn" data-tool="polygon" title="正多边形 (Polygon - 默认五边形)">⬠</button>
              <button class="tool-item-btn" data-tool="bezier" title="贝塞尔曲线 (Bezier Curve - 点击拖曳控制点)">〰️</button>
              <button class="tool-item-btn" data-tool="pen_path" title="钢笔连续路径 (Pen Path)">〽️</button>
              <div style="width:1px; height:20px; background:var(--border-color); margin:0 4px;"></div>
              <button class="tool-item-btn" data-tool="fill" title="区域自动填色 (Flood Fill 桶填充)">🪣</button>
              <button class="tool-item-btn" data-tool="color_picker" title="吸管取色 (Eyedropper - 快捷键I)">💉</button>
            </div>

            <div class="panel-controls-group">
              <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer; color:var(--warning-color); font-weight:bold;" title="开启后将示例图底图半透明垫在绘图区底层，供初学者透写临摹练习"><input type="checkbox" id="chk-trace-watermark"> 👁️ 透写水印底图</label>
              <button id="draw-btn-reset-zoom" class="btn btn-icon-only" title="居中复位绘图区">🔄</button>
              <button id="btn-undo" class="btn btn-icon-only" title="撤销 (Ctrl+Z)" disabled>↩️</button>
              <button id="btn-redo" class="btn btn-icon-only" title="重做 (Ctrl+Y)" disabled>↪️</button>
              <button id="btn-clear-canvas" class="btn" title="清空主画板重画">🗑️ 清空</button>
              <button id="btn-trigger-score" class="btn btn-primary" style="font-size:14px; padding:6px 16px; font-weight:bold;">🤖 AI智能评分 ★★★★★</button>
            </div>
          </div>

          <!-- 顶部工具参数调节栏 -->
          <div style="background:var(--bg-input); border-bottom:1px solid var(--border-color); padding:6px 16px; display:flex; align-items:center; justify-content:space-between; font-size:12px;">
            <div style="display:flex; align-items:center; gap:20px;">
              <div class="param-slider-item">
                <span>粗细:</span>
                <input type="range" id="brush-size-slider" min="1" max="50" value="4">
                <span id="brush-size-val" style="width:32px; font-weight:bold;">4px</span>
              </div>
              <div class="param-slider-item">
                <span>透明度:</span>
                <input type="range" id="brush-opacity-slider" min="5" max="100" value="100">
                <span id="brush-opacity-val" style="width:36px; font-weight:bold;">100%</span>
              </div>
              <div class="param-slider-item">
                <span>平滑度(防抖):</span>
                <input type="range" id="brush-smooth-slider" min="0" max="100" value="60">
                <span id="brush-smooth-val" style="width:36px; font-weight:bold;">60%</span>
              </div>
              <div class="param-slider-item">
                <span>填色容差:</span>
                <input type="range" id="fill-tolerance-slider" min="0" max="100" value="30">
                <span id="fill-tolerance-val" style="width:24px; font-weight:bold;">30</span>
              </div>
            </div>
            <div style="color:var(--text-secondary);">
              支持滚轮缩放 / 双指捏合 / 按住空格拖拽
            </div>
          </div>

          <!-- 绘图物理画布 -->
          <div class="canvas-viewport">
            <canvas id="drawing-canvas"></canvas>
          </div>

          <!-- 底部浮动色彩控制栏 -->
          <div class="panel-bottom-toolbar">
            <!-- 预设色彩矩阵 -->
            <div id="preset-palette-grid" style="display:flex; gap:6px; align-items:center;"></div>
            <div style="width:1px; height:24px; background:var(--border-color); margin:0 4px;"></div>
            <!-- 自定义选色与吸管 -->
            <div style="display:flex; align-items:center; gap:8px;">
              <input type="color" id="native-color-picker" value="#000000" style="width:28px; height:28px; border:none; background:transparent; cursor:pointer;" title="打开系统取色面板">
              <input type="text" id="input-color-hex" value="#000000" maxlength="7" style="width:72px; padding:4px 8px; border-radius:4px; border:1px solid var(--border-color); background:var(--bg-input); color:var(--text-primary); font-size:12px; font-family:monospace; font-weight:bold; text-align:center;" title="自定义HEX色值">
              <button id="btn-trigger-eyedropper" class="btn" style="padding:4px 10px; font-size:12px;" title="吸管吸取画面色彩 (快捷键I)">💉 吸管</button>
            </div>
            <div style="width:1px; height:24px; background:var(--border-color); margin:0 4px;"></div>
            <!-- 近期与收藏色彩 -->
            <div style="display:flex; align-items:center; gap:6px; font-size:12px; color:var(--text-secondary);">
              <span>近期:</span>
              <div id="recent-colors-list" style="display:flex; gap:4px; align-items:center;"></div>
              <span style="margin-left:8px;">收藏:</span>
              <div id="favorite-colors-list" style="display:flex; gap:4px; align-items:center;"></div>
              <button id="btn-fav-current-color" class="btn btn-icon-only" style="padding:4px;" title="收藏/移除当前选择的色彩">❤️</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>

  <!-- 3. AI 评分报告模态弹窗 -->
  <div id="modal-scoring-report" class="modal-container">
    <div class="modal-overlay"></div>
    <div class="modal-content" style="max-width:820px;">
      <div class="modal-header">
        <h3>🏆 AI 智能临摹测评分析报告</h3>
        <button class="btn-close-modal btn btn-icon-only" style="border:none; background:transparent; font-size:18px;">✖</button>
      </div>
      <div class="modal-body">
        <div class="report-header-banner">
          <h2 id="report-level-title" style="font-size:24px; font-weight:800;">关卡 #1: 红苹果起步</h2>
          <div id="report-stars-box" class="report-stars-box"></div>
          <div id="report-time-spent" style="color:var(--text-secondary); font-size:13px; margin-top:4px;"></div>
        </div>

        <div style="display:grid; grid-template-columns: 240px 1fr; gap:20px; margin-bottom:24px; align-items:center;">
          <div class="report-total-score-box" style="margin-bottom:0; height:100%;">
            <div id="report-total-score-val" class="score-big-num">95.0</div>
            <div class="score-label">总评分 (AI 视觉吻合)</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:8px; text-align:center;">基于轮廓、线条、重心与色感综合推算</div>
          </div>
          <div class="report-metrics-grid" style="margin-bottom:0; height:100%;">
            <div class="metric-card">
              <div class="metric-name">✏️ 线条轮廓与防抖流畅度</div>
              <div id="report-metric-line" class="metric-val val-line">95分</div>
            </div>
            <div class="metric-card">
              <div class="metric-name">📐 结构比例与形体重心</div>
              <div id="report-metric-structure" class="metric-val val-structure">92分</div>
            </div>
            <div class="metric-card">
              <div class="metric-name">🎨 色彩还原与过渡均匀度</div>
              <div id="report-metric-color" class="metric-val val-color">98分</div>
            </div>
            <div class="metric-card">
              <div class="metric-name">📊 目标区域总体完成度</div>
              <div id="report-metric-completion" class="metric-val val-completion">100%</div>
            </div>
          </div>
        </div>

        <div id="report-heatmap-hint" style="display:none; background:rgba(255,59,48,0.12); color:var(--danger-color); padding:12px 16px; border-radius:8px; margin-bottom:20px; font-size:13px; border:1px solid rgba(255,59,48,0.3); line-height:1.5;">
          ⚠️ <b>AI 视觉识别诊断提示：</b> AI 已经在右侧主画板的【标注层】中，用红色虚线警告圈为你标注出了与参考图误差较大或比例失调的局部位置，请退出报告后对照原图进行针对性修改！
        </div>

        <div class="report-suggestions-box">
          <div class="suggestions-title">💡 AI 导师专案指导与进阶训练建议：</div>
          <ul id="report-suggestions-list" style="padding-left:16px;"></ul>
        </div>
      </div>
      <div class="modal-footer">
        <button id="btn-export-score-report" class="btn btn-primary" style="font-weight:bold;">📥 导出测评海报PNG</button>
        <button id="btn-export-comparison-grid" class="btn">🖼️ 导出比对拼图</button>
        <button id="btn-report-retry" class="btn">🔄 清空再练一次</button>
        <button id="btn-report-next-level" class="btn btn-success" style="font-weight:bold;">⏭️ 挑战下一关</button>
      </div>
    </div>
  </div>

  <!-- 4. 纸张临摹扫描拍照模态弹窗 -->
  <div id="modal-paper-camera" class="modal-container">
    <div class="modal-overlay"></div>
    <div class="modal-content" style="max-width:700px;">
      <div class="modal-header">
        <h3>📷 纸张临摹扫描与智能识别系统</h3>
        <button class="btn-close-modal btn btn-icon-only" style="border:none; background:transparent; font-size:18px;">✖</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom:12px; color:var(--text-secondary); font-size:13px; line-height:1.5;">
          <b>纸张扫描使用说明：</b>请将手机或电脑后置摄像头对准你画在真实白纸上的作品。系统内部的 <code>PerspectiveCorrector</code> 算法引擎将自动侦测纸张四角、拉正倾斜透视、执行灰度世界白平衡与去阴影增强！
        </div>
        <div style="position:relative; width:100%; border-radius:12px; overflow:hidden; background:#000; border:2px solid var(--border-color); display:flex; align-items:center; justify-content:center;">
          <video id="camera-video-preview" autoplay playsinline muted style="width:100%; max-height:450px; object-fit:contain;"></video>
          <div style="position:absolute; inset:20px; border:2px dashed rgba(0,122,255,0.6); border-radius:8px; pointer-events:none; display:flex; align-items:center; justify-content:center;">
            <span style="background:rgba(0,0,0,0.6); color:#fff; padding:4px 12px; border-radius:14px; font-size:12px;">📄 请尽量将白纸边框对准虚线区域</span>
          </div>
        </div>
        <div style="margin-top:14px; background:rgba(0,122,255,0.1); border:1px solid rgba(0,122,255,0.3); padding:12px; border-radius:8px; font-size:12px; color:var(--text-primary); line-height:1.5;">
          💡 <b>桌面预览无摄像头体验保证：</b> 如你当前使用电脑桌面浏览器或未开启摄像头硬件权限，本系统已内置商业级【纸张模拟扫描引擎】，点击下方拍照按钮同样可以模拟真实纸张倾斜、环境阴影与自动透视矫正 AI 评分的全套流程！
        </div>
      </div>
      <div class="modal-footer" style="justify-content:center;">
        <button id="btn-camera-capture" class="btn btn-primary" style="font-size:16px; padding:12px 36px; font-weight:800; box-shadow:0 4px 16px rgba(0,122,255,0.4);">📸 立即扫描识别并执行 AI 评分</button>
      </div>
    </div>
  </div>

  <!-- 嵌入式模块化捆绑脚本 (保证在沙箱与离线环境零依赖极速启动) -->
  <script type="module">
${bundledJs}
  </script>
</body>
</html>
`;

fs.writeFileSync('index.html', htmlTemplate, 'utf8');
console.log('Successfully generated index.html with inline styles and modular JS bundle!');
