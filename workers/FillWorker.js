/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 区域填充计算后台线程 (Fill Web Worker)
 * AI Smart Stick-Figure Copying & Drawing Training System - Fill Worker
 * ============================================================================
 * 当画布分辨率达到超高清级别 (如 4K Retina) 或存在复杂细密闭合轮廓时，
 * 桶填充 (Flood Fill) 算法在主 UI 线程递归可能产生短暂阻塞。
 * 本 Worker 接收源图像 TypedArray 与起始着色坐标，在独立线程执行极速扫描线寻路，
 * 将填充完成后的矩阵高速传回主线程并绘制到目标图层。
 */

self.onmessage = function (e) {
  const { type, payload } = e.data;
  if (type === 'RUN_FLOOD_FILL') {
    const { buffer, width, height, startX, startY, fillRgb, tolerance } = payload;
    const data = new Uint8ClampedArray(buffer);

    // 执行扫描线队列算法
    runScanlineFill(data, width, height, startX, startY, fillRgb, tolerance);

    // 将计算完成的缓冲数据传回主线程
    self.postMessage({
      type: 'FLOOD_FILL_COMPLETE',
      buffer: data.buffer
    }, [data.buffer]);
  }
};

function runScanlineFill(data, width, height, x, y, fillRgb, tolerance) {
  const queue = [[x, y]];
  const visited = new Uint8Array(width * height);
  const startPos = (y * width + x) * 4;
  const sR = data[startPos], sG = data[startPos + 1], sB = data[startPos + 2], sA = data[startPos + 3];
  const { r: fR, g: fG, b: fB, a: fA } = fillRgb;

  while (queue.length > 0) {
    const [curX, curY] = queue.pop();
    let idx = curY * width + curX;
    if (visited[idx]) continue;

    let left = curX, right = curX;
    while (left > 0 && !visited[idx - 1] && match(data, (idx - 1) * 4, sR, sG, sB, sA, tolerance)) { left--; idx--; }
    idx = curY * width + curX;
    while (right < width - 1 && !visited[idx + 1] && match(data, (idx + 1) * 4, sR, sG, sB, sA, tolerance)) { right++; idx++; }

    for (let i = left; i <= right; i++) {
      const p = (curY * width + i) * 4;
      data[p] = fR; data[p + 1] = fG; data[p + 2] = fB; data[p + 3] = fA;
      visited[curY * width + i] = 1;

      if (curY > 0 && !visited[(curY - 1) * width + i] && match(data, ((curY - 1) * width + i) * 4, sR, sG, sB, sA, tolerance)) {
        queue.push([i, curY - 1]);
      }
      if (curY < height - 1 && !visited[(curY + 1) * width + i] && match(data, ((curY + 1) * width + i) * 4, sR, sG, sB, sA, tolerance)) {
        queue.push([i, curY + 1]);
      }
    }
  }
}

function match(data, pos, r, g, b, a, tol) {
  return Math.hypot(data[pos] - r, data[pos + 1] - g, data[pos + 2] - b) <= tol;
}
