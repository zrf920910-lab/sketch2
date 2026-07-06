/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 30关卡完整配置与渲染引擎
 * AI Smart Stick-Figure Copying & Drawing Training System - Level Definitions
 * ============================================================================
 * 包含三个阶段共30个独立关卡的元数据、难度星级、配色指导以及矢量绘制指令。
 * 所有示例图采用程序化矢量绘制(Vector Procedural Drawing)，无第三方图链依赖，确保百分百离线可用与极其清晰的无限缩放。
 */

export const LEVELS = [
  // ==========================================================================
  // 第一阶段（关卡 1~10）：单线条简笔画（仅黑线、无颜色、无阴影，训练基础线条流畅度与比例）
  // ==========================================================================
  {
    id: 1,
    stage: 1,
    title: '红苹果起步 (Apple)',
    difficulty: 1,
    category: '水果静物',
    tags: ['单线', '基础弧线', '圆润'],
    desc: '最基础的单线条简笔画，练习流畅的圆形外部轮廓与顶部果蒂细节。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, width, height) => {
      const cx = width / 2, cy = height / 2 + 20;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      // 苹果本体轮廓
      ctx.moveTo(cx, cy - 120);
      ctx.bezierCurveTo(cx - 140, cy - 150, cx - 180, cy + 40, cx - 60, cy + 140);
      ctx.quadraticCurveTo(cx, cy + 120, cx + 60, cy + 140);
      ctx.bezierCurveTo(cx + 180, cy + 40, cx + 140, cy - 150, cx, cy - 120);
      ctx.stroke();
      // 果蒂
      ctx.beginPath();
      ctx.moveTo(cx, cy - 120);
      ctx.quadraticCurveTo(cx + 20, cy - 170, cx + 30, cy - 180);
      ctx.stroke();
      // 叶子
      ctx.beginPath();
      ctx.moveTo(cx + 15, cy - 150);
      ctx.quadraticCurveTo(cx + 80, cy - 180, cx + 70, cy - 120);
      ctx.quadraticCurveTo(cx + 30, cy - 120, cx + 15, cy - 150);
      ctx.stroke();
    }
  },
  {
    id: 2,
    stage: 1,
    title: '弯弯香蕉 (Banana)',
    difficulty: 1,
    category: '水果静物',
    tags: ['长弧线', '平行曲线'],
    desc: '感受长弧线的平滑过渡，注意两条主平行曲线之间的间距控制。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 140, cy + 100);
      ctx.bezierCurveTo(cx - 100, cy - 80, cx + 60, cy - 140, cx + 160, cy - 80);
      ctx.bezierCurveTo(cx + 80, cy - 60, cx - 40, cy + 40, cx - 100, cy + 140);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 115, cy + 85);
      ctx.quadraticCurveTo(cx - 20, cy - 30, cx + 145, cy - 85);
      ctx.stroke();
    }
  },
  {
    id: 3,
    stage: 1,
    title: '温馨马克杯 (Cup)',
    difficulty: 1,
    category: '生活用品',
    tags: ['椭圆透视', '垂直线', '对称'],
    desc: '训练椭圆形杯口透视与杯身线条的对称垂直关系。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2 - 20, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 杯口椭圆
      ctx.beginPath();
      ctx.ellipse(cx, cy - 80, 100, 30, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 杯身
      ctx.beginPath();
      ctx.moveTo(cx - 100, cy - 80);
      ctx.lineTo(cx - 80, cy + 100);
      ctx.quadraticCurveTo(cx, cy + 130, cx + 80, cy + 100);
      ctx.lineTo(cx + 100, cy - 80);
      ctx.stroke();
      // 杯把
      ctx.beginPath();
      ctx.moveTo(cx + 90, cy - 40);
      ctx.bezierCurveTo(cx + 180, cy - 40, cx + 180, cy + 60, cx + 85, cy + 60);
      ctx.stroke();
    }
  },
  {
    id: 4,
    stage: 1,
    title: '经典小汽车 (Car)',
    difficulty: 2,
    category: '交通工具',
    tags: ['几何组合', '直线与弧线', '车轮'],
    desc: '几何图形与圆的组合练习，注意车轮的同心圆与车顶台阶。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 + 20;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 车身轮廓
      ctx.beginPath();
      ctx.moveTo(cx - 160, cy + 40);
      ctx.lineTo(cx - 160, cy - 10);
      ctx.lineTo(cx - 100, cy - 20);
      ctx.lineTo(cx - 60, cy - 80);
      ctx.lineTo(cx + 60, cy - 80);
      ctx.lineTo(cx + 120, cy - 10);
      ctx.lineTo(cx + 160, cy - 10);
      ctx.lineTo(cx + 160, cy + 40);
      ctx.closePath();
      ctx.stroke();
      // 左右车轮
      [cx - 90, cx + 90].forEach(x => {
        ctx.beginPath();
        ctx.arc(x, cy + 40, 35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, cy + 40, 15, 0, Math.PI * 2);
        ctx.stroke();
      });
      // 车窗
      ctx.beginPath();
      ctx.rect(cx - 45, cy - 65, 40, 40);
      ctx.rect(cx + 5, cy - 65, 50, 40);
      ctx.stroke();
    }
  },
  {
    id: 5,
    stage: 1,
    title: '翱翔小飞机 (Plane)',
    difficulty: 2,
    category: '交通工具',
    tags: ['流线型', '对角线', '机翼'],
    desc: '练习对角方向的流线型机身与左右对称的机翼造型。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      // 机身
      ctx.moveTo(cx - 160, cy);
      ctx.quadraticCurveTo(cx - 50, cy - 40, cx + 160, cy - 20);
      ctx.quadraticCurveTo(cx + 180, cy, cx + 160, cy + 20);
      ctx.quadraticCurveTo(cx - 50, cy + 40, cx - 160, cy);
      ctx.stroke();
      // 主机翼
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 25);
      ctx.lineTo(cx - 60, cy - 120);
      ctx.lineTo(cx + 20, cy - 120);
      ctx.lineTo(cx + 50, cy - 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy + 25);
      ctx.lineTo(cx - 60, cy + 120);
      ctx.lineTo(cx + 20, cy + 120);
      ctx.lineTo(cx + 50, cy + 20);
      ctx.stroke();
      // 尾翼
      ctx.beginPath();
      ctx.moveTo(cx - 130, cy - 10);
      ctx.lineTo(cx - 160, cy - 60);
      ctx.lineTo(cx - 130, cy - 60);
      ctx.lineTo(cx - 100, cy - 15);
      ctx.stroke();
    }
  },
  {
    id: 6,
    stage: 1,
    title: '机灵小猫咪 (Cat)',
    difficulty: 2,
    category: '动物朋友',
    tags: ['三角形耳', '胡须', '圆脑袋'],
    desc: '组合圆形头部与尖尖的三角形耳朵，练习细长平行的胡须线条。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 脑袋轮廓与耳朵
      ctx.beginPath();
      ctx.arc(cx, cy + 20, 100, 0, Math.PI * 2);
      ctx.stroke();
      // 左耳
      ctx.beginPath();
      ctx.moveTo(cx - 80, cy - 40);
      ctx.lineTo(cx - 100, cy - 130);
      ctx.lineTo(cx - 20, cy - 80);
      ctx.stroke();
      // 右耳
      ctx.beginPath();
      ctx.moveTo(cx + 80, cy - 40);
      ctx.lineTo(cx + 100, cy - 130);
      ctx.lineTo(cx + 20, cy - 80);
      ctx.stroke();
      // 眼睛与鼻子
      ctx.beginPath();
      ctx.arc(cx - 35, cy, 10, 0, Math.PI * 2);
      ctx.arc(cx + 35, cy, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 25); ctx.lineTo(cx + 10, cy + 25); ctx.lineTo(cx, cy + 38); ctx.closePath();
      ctx.stroke();
      // 胡须
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 50, cy + 20); ctx.lineTo(cx + dir * 130, cy + 10);
        ctx.moveTo(cx + dir * 50, cy + 35); ctx.lineTo(cx + dir * 135, cy + 35);
        ctx.moveTo(cx + dir * 50, cy + 50); ctx.lineTo(cx + dir * 130, cy + 60);
        ctx.stroke();
      });
    }
  },
  {
    id: 7,
    stage: 1,
    title: '忠诚小狗 (Dog)',
    difficulty: 2,
    category: '动物朋友',
    tags: ['下垂耳', '大鼻子', '活泼'],
    desc: '练习弧形下垂耳朵与生动面部表情的结合，把控左右对称关系。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 脑袋
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110, 90, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 下垂耳
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 90, cy - 40);
        ctx.bezierCurveTo(cx + dir * 160, cy - 20, cx + dir * 150, cy + 100, cx + dir * 80, cy + 60);
        ctx.stroke();
      });
      // 眼睛与鼻头
      ctx.beginPath();
      ctx.arc(cx - 40, cy - 15, 12, 0, Math.PI * 2);
      ctx.arc(cx + 40, cy - 15, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 25, 22, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 41); ctx.lineTo(cx, cy + 65);
      ctx.stroke();
    }
  },
  {
    id: 8,
    stage: 1,
    title: '萌萌长耳兔 (Rabbit)',
    difficulty: 3,
    category: '动物朋友',
    tags: ['超长耳朵', '纵向比例', '灵动'],
    desc: '挑战垂直向上的修长兔耳朵，重点体会长线条一气呵成的运笔。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 + 50;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 脑袋
      ctx.beginPath();
      ctx.arc(cx, cy, 85, 0, Math.PI * 2);
      ctx.stroke();
      // 长耳朵
      [-1, 1].forEach((dir, i) => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 35, cy - 80);
        ctx.bezierCurveTo(cx + dir * 80, cy - 260, cx + dir * 10, cy - 280, cx + dir * 15, cy - 80);
        ctx.stroke();
      });
      // 五官
      ctx.beginPath();
      ctx.arc(cx - 30, cy - 10, 8, 0, Math.PI * 2);
      ctx.arc(cx + 30, cy - 10, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy + 20); ctx.lineTo(cx, cy + 30); ctx.lineTo(cx + 15, cy + 20);
      ctx.stroke();
    }
  },
  {
    id: 9,
    stage: 1,
    title: '欢乐小鱼 (Fish)',
    difficulty: 3,
    category: '自然海洋',
    tags: ['流线机身', '扇形鱼尾', '鱼鳞'],
    desc: '流线型鱼身与呈扇形展开的鱼尾，尝试用弧线表现鱼鳞细节。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 鱼身
      ctx.beginPath();
      ctx.moveTo(cx - 140, cy);
      ctx.quadraticCurveTo(cx - 40, cy - 100, cx + 80, cy);
      ctx.quadraticCurveTo(cx - 40, cy + 100, cx - 140, cy);
      ctx.stroke();
      // 鱼尾
      ctx.beginPath();
      ctx.moveTo(cx + 80, cy);
      ctx.lineTo(cx + 160, cy - 70);
      ctx.quadraticCurveTo(cx + 140, cy, cx + 160, cy + 70);
      ctx.closePath();
      ctx.stroke();
      // 鱼翅与鱼眼
      ctx.beginPath();
      ctx.arc(cx - 90, cy - 15, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 65); ctx.quadraticCurveTo(cx - 10, cy - 110, cx + 10, cy - 50);
      ctx.stroke();
    }
  },
  {
    id: 10,
    stage: 1,
    title: '翩翩彩蝶 (Butterfly)',
    difficulty: 3,
    category: '自然昆虫',
    tags: ['完全对称', '优美双翼', '触角'],
    desc: '第一阶段毕业作品！练习左右高度对称的优美双翼与卷曲触角。',
    targetColor: '#000000',
    gridSize: 40,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // 身体
      ctx.beginPath();
      ctx.ellipse(cx, cy, 12, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 触角
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 5, cy - 70);
        ctx.bezierCurveTo(cx + dir * 30, cy - 120, cx + dir * 60, cy - 120, cx + dir * 45, cy - 100);
        ctx.stroke();
      });
      // 翅膀
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 10, cy - 30);
        ctx.bezierCurveTo(cx + dir * 160, cy - 140, cx + dir * 180, cy + 20, cx + dir * 10, cy + 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + dir * 10, cy + 25);
        ctx.bezierCurveTo(cx + dir * 120, cy + 40, cx + dir * 100, cy + 140, cx + dir * 10, cy + 60);
        ctx.stroke();
      });
    }
  },

  // ==========================================================================
  // 第二阶段（关卡 11~20）：漫画卡通风格（Q版角色、色彩搭配、简单阴影与填充）
  // ==========================================================================
  {
    id: 11,
    stage: 2,
    title: 'Q版活力少年 (Chibi Boy)',
    difficulty: 3,
    category: '漫画角色',
    tags: ['Q版比例', '色彩填充', '大头'],
    desc: '2头身Q版漫画角色，引入活泼的色彩搭配，注意大头与小身体的呆萌比例。',
    targetColor: '#FF9500',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 - 20;
      // 脸部底色
      ctx.fillStyle = '#FFE5D4';
      ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 5; ctx.stroke();
      // 头发
      ctx.fillStyle = '#6B4226';
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 75, Math.PI, Math.PI * 2);
      ctx.lineTo(cx + 80, cy + 20); ctx.lineTo(cx + 50, cy - 10);
      ctx.lineTo(cx + 20, cy - 20); ctx.lineTo(cx, cy - 40);
      ctx.lineTo(cx - 20, cy - 20); ctx.lineTo(cx - 60, cy - 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 眼睛与微笑
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(cx - 25, cy + 10, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 25, cy + 10, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + 30, 15, 0, Math.PI); ctx.stroke();
      // 身体衣服
      ctx.fillStyle = '#007AFF';
      ctx.beginPath();
      ctx.rect(cx - 40, cy + 75, 80, 70);
      ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 12,
    stage: 2,
    title: '元气动漫少女 (Anime Girl)',
    difficulty: 3,
    category: '漫画角色',
    tags: ['双马尾', '大眼睛', '腮红'],
    desc: '练习动漫特征的大眼睛与元气双马尾，尝试使用粉色表现可爱腮红。',
    targetColor: '#FF2D55',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 - 20;
      ctx.fillStyle = '#FFF0E6';
      ctx.beginPath(); ctx.arc(cx, cy, 65, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#222'; ctx.lineWidth = 5; ctx.stroke();
      // 双马尾
      ctx.fillStyle = '#FF4F81';
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 60, cy - 20);
        ctx.bezierCurveTo(cx + dir * 140, cy - 60, cx + dir * 150, cy + 80, cx + dir * 70, cy + 40);
        ctx.fill(); ctx.stroke();
      });
      // 刘海
      ctx.beginPath();
      ctx.arc(cx, cy - 15, 70, Math.PI * 1.1, Math.PI * 1.9);
      ctx.fill(); ctx.stroke();
      // 闪亮大眼睛
      ctx.fillStyle = '#5856D6';
      [-1, 1].forEach(dir => {
        ctx.beginPath(); ctx.ellipse(cx + dir * 25, cy + 10, 12, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(cx + dir * 25 - 4, cy + 5, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5856D6';
      });
      // 腮红
      ctx.fillStyle = 'rgba(255, 45, 85, 0.4)';
      ctx.beginPath(); ctx.arc(cx - 45, cy + 25, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 45, cy + 25, 10, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    id: 13,
    stage: 2,
    title: '萌萌智能机器人 (Robot)',
    difficulty: 3,
    category: '科幻卡通',
    tags: ['金属灰', '发光天线', '几何方形'],
    desc: '利用方形与圆角矩形构建科技感机器人，注意天线与面板的对比。',
    targetColor: '#34C759',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 - 10;
      ctx.fillStyle = '#C7C7CC'; ctx.strokeStyle = '#333'; ctx.lineWidth = 6;
      // 头部方形
      ctx.beginPath(); ctx.roundRect(cx - 70, cy - 70, 140, 110, 15); ctx.fill(); ctx.stroke();
      // 天线
      ctx.beginPath(); ctx.moveTo(cx, cy - 70); ctx.lineTo(cx, cy - 110); ctx.stroke();
      ctx.fillStyle = '#FF3B30'; ctx.beginPath(); ctx.arc(cx, cy - 115, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 眼睛屏幕
      ctx.fillStyle = '#1C1C1E'; ctx.beginPath(); ctx.roundRect(cx - 50, cy - 40, 100, 45, 10); ctx.fill();
      ctx.fillStyle = '#34C759';
      ctx.beginPath(); ctx.arc(cx - 25, cy - 18, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 25, cy - 18, 10, 0, Math.PI * 2); ctx.fill();
      // 身体
      ctx.fillStyle = '#8E8E93'; ctx.beginPath(); ctx.roundRect(cx - 60, cy + 50, 120, 90, 10); ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 14,
    stage: 2,
    title: '呆萌小企鹅 (Penguin)',
    difficulty: 3,
    category: '动物朋友',
    tags: ['黑白分明', '黄嘴巴', '圆胖'],
    desc: '经典黑白块面配上亮黄色嘴巴与脚掌，训练色块与包围线条的协调。',
    targetColor: '#007AFF',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      // 黑身体
      ctx.fillStyle = '#1C1C1E'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 90, 120, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 白肚皮
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(cx, cy + 15, 65, 85, 0, 0, Math.PI * 2); ctx.fill();
      // 眼睛与黄嘴巴
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(cx - 30, cy - 30, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 30, cy - 30, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF9500';
      ctx.beginPath(); ctx.moveTo(cx, cy - 15); ctx.lineTo(cx - 25, cy + 5); ctx.lineTo(cx + 25, cy + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 左右翅膀
      ctx.fillStyle = '#1C1C1E';
      [-1, 1].forEach(dir => {
        ctx.beginPath(); ctx.ellipse(cx + dir * 90, cy + 10, 20, 50, dir * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }
  },
  {
    id: 15,
    stage: 2,
    title: '温馨童话小屋 (House)',
    difficulty: 4,
    category: '卡通场景',
    tags: ['红色屋顶', '烟囱', '窗户'],
    desc: '练习建筑直角与坡度屋顶的结合，加入温馨烟囱与窗户黄色暖光。',
    targetColor: '#FF3B30',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 + 20;
      ctx.strokeStyle = '#222'; ctx.lineWidth = 6;
      // 墙体
      ctx.fillStyle = '#FFF3D1';
      ctx.beginPath(); ctx.rect(cx - 90, cy - 20, 180, 120); ctx.fill(); ctx.stroke();
      // 屋顶
      ctx.fillStyle = '#FF3B30';
      ctx.beginPath(); ctx.moveTo(cx - 110, cy - 20); ctx.lineTo(cx, cy - 110); ctx.lineTo(cx + 110, cy - 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 烟囱
      ctx.fillStyle = '#8B572A';
      ctx.beginPath(); ctx.rect(cx + 40, cy - 100, 30, 50); ctx.fill(); ctx.stroke();
      // 门窗
      ctx.fillStyle = '#8B572A'; ctx.beginPath(); ctx.rect(cx - 25, cy + 30, 50, 70); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFCC00'; ctx.beginPath(); ctx.rect(cx - 70, cy + 10, 30, 30); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(cx + 40, cy + 10, 30, 30); ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 16,
    stage: 2,
    title: '冲天梦想火箭 (Rocket)',
    difficulty: 4,
    category: '科幻卡通',
    tags: ['火焰喷射', '推进翼', '太空'],
    desc: '流线箭体与鲜艳火焰喷射，学习红白蓝三原色在动感卡通中的运用。',
    targetColor: '#007AFF',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 - 20;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
      // 尾部火焰
      ctx.fillStyle = '#FF9500';
      ctx.beginPath(); ctx.moveTo(cx - 40, cy + 100); ctx.lineTo(cx, cy + 180); ctx.lineTo(cx + 40, cy + 100); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFCC00';
      ctx.beginPath(); ctx.moveTo(cx - 20, cy + 100); ctx.lineTo(cx, cy + 150); ctx.lineTo(cx + 20, cy + 100); ctx.closePath(); ctx.fill();
      // 左右推进尾翼
      ctx.fillStyle = '#FF3B30';
      ctx.beginPath(); ctx.moveTo(cx - 60, cy + 40); ctx.lineTo(cx - 100, cy + 110); ctx.lineTo(cx - 60, cy + 100); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 60, cy + 40); ctx.lineTo(cx + 100, cy + 110); ctx.lineTo(cx + 60, cy + 100); ctx.closePath(); ctx.fill(); ctx.stroke();
      // 箭体
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(cx, cy - 140); ctx.quadraticCurveTo(cx - 70, cy - 40, cx - 60, cy + 100); ctx.lineTo(cx + 60, cy + 100); ctx.quadraticCurveTo(cx + 70, cy - 40, cx, cy - 140); ctx.fill(); ctx.stroke();
      // 红箭头与舷窗
      ctx.fillStyle = '#FF3B30';
      ctx.beginPath(); ctx.moveTo(cx, cy - 140); ctx.quadraticCurveTo(cx - 35, cy - 90, cx - 40, cy - 60); ctx.lineTo(cx + 40, cy - 60); ctx.quadraticCurveTo(cx + 35, cy - 90, cx, cy - 140); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#007AFF'; ctx.beginPath(); ctx.arc(cx, cy - 10, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 17,
    stage: 2,
    title: '憨厚国宝熊猫 (Panda)',
    difficulty: 4,
    category: '动物朋友',
    tags: ['黑眼圈', '竹叶绿色', '憨态'],
    desc: '标志性黑眼圈与大圆脸，手持翠绿竹枝，体验黑白灰与亮绿的碰撞。',
    targetColor: '#34C759',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
      // 耳朵
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(cx - 75, cy - 70, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 75, cy - 70, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 头部
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(cx, cy, 95, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 黑眼圈
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.ellipse(cx - 40, cy - 10, 25, 18, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 40, cy - 10, 25, 18, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath(); ctx.arc(cx - 35, cy - 12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 35, cy - 12, 6, 0, Math.PI * 2); ctx.fill();
      // 鼻嘴
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx, cy + 25, 12, 0, Math.PI * 2); ctx.fill();
      // 竹叶
      ctx.fillStyle = '#34C759'; ctx.beginPath(); ctx.ellipse(cx + 80, cy + 50, 35, 12, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 18,
    stage: 2,
    title: '绿色萌小恐龙 (Dinosaur)',
    difficulty: 4,
    category: '科幻卡通',
    tags: ['绿色背脊', '小短手', '粗尾巴'],
    desc: '背部连续的小角背脊与粗壮可爱的长尾巴，练习多边形与弧线的交替。',
    targetColor: '#34C759',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 + 10;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.fillStyle = '#34C759';
      // 身体与尾巴
      ctx.beginPath();
      ctx.moveTo(cx - 80, cy - 80);
      ctx.quadraticCurveTo(cx + 20, cy - 120, cx + 40, cy - 60);
      ctx.quadraticCurveTo(cx + 60, cy - 20, cx + 140, cy + 40);
      ctx.quadraticCurveTo(cx + 60, cy + 100, cx + 20, cy + 100);
      ctx.lineTo(cx - 60, cy + 100);
      ctx.quadraticCurveTo(cx - 120, cy + 40, cx - 80, cy - 80);
      ctx.fill(); ctx.stroke();
      // 背部尖刺
      ctx.fillStyle = '#FF9500';
      [cx + 20, cx + 60, cx + 100].forEach((x, i) => {
        ctx.beginPath(); ctx.moveTo(x - 15, cy - 50 + i * 25); ctx.lineTo(x, cy - 70 + i * 25); ctx.lineTo(x + 10, cy - 40 + i * 25); ctx.fill(); ctx.stroke();
      });
      // 大眼睛
      ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(cx - 40, cy - 60, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx - 35, cy - 60, 8, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    id: 19,
    stage: 2,
    title: '深海黄潜水艇 (Submarine)',
    difficulty: 5,
    category: '交通工具',
    tags: ['潜望镜', '推进螺旋桨', '亮黄'],
    desc: '经典黄色潜水艇，练习圆筒形艇身与顶部曲折潜望镜的工业感结合。',
    targetColor: '#FFCC00',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.fillStyle = '#FFCC00';
      // 主体椭圆
      ctx.beginPath(); ctx.roundRect(cx - 120, cy - 50, 220, 100, 50); ctx.fill(); ctx.stroke();
      // 潜望镜
      ctx.beginPath(); ctx.moveTo(cx - 20, cy - 50); ctx.lineTo(cx - 20, cy - 110); ctx.lineTo(cx + 20, cy - 110); ctx.lineTo(cx + 20, cy - 90); ctx.lineTo(cx, cy - 90); ctx.lineTo(cx, cy - 50); ctx.fill(); ctx.stroke();
      // 舷窗
      ctx.fillStyle = '#007AFF';
      [-50, 10, 70].forEach(x => {
        ctx.beginPath(); ctx.arc(cx + x, cy, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // 尾部推进器
      ctx.fillStyle = '#FF3B30';
      ctx.beginPath(); ctx.moveTo(cx - 120, cy - 30); ctx.lineTo(cx - 160, cy - 50); ctx.lineTo(cx - 160, cy + 50); ctx.lineTo(cx - 120, cy + 30); ctx.fill(); ctx.stroke();
    }
  },
  {
    id: 20,
    stage: 2,
    title: '奇迹魔法星棒 (Magic Wand)',
    difficulty: 5,
    category: '奇幻物品',
    tags: ['五角星', '发光特效', '丝带'],
    desc: '第二阶段毕业作品！绘制精准规整的黄金五角星与环绕飘逸的小仙女丝带。',
    targetColor: '#FFCC00',
    gridSize: 35,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 - 30;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
      // 手柄
      ctx.fillStyle = '#FF2D55';
      ctx.beginPath(); ctx.roundRect(cx - 12, cy + 40, 24, 150, 12); ctx.fill(); ctx.stroke();
      // 五角星顶
      ctx.fillStyle = '#FFCC00';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 72 - 18) * Math.PI / 180;
        const x = cx + Math.cos(angle) * 75;
        const y = cy + Math.sin(angle) * 75;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        const angleInner = (i * 72 + 18) * Math.PI / 180;
        ctx.lineTo(cx + Math.cos(angleInner) * 30, cy + Math.sin(angleInner) * 30);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 环绕光芒
      ctx.strokeStyle = '#FF9500'; ctx.lineWidth = 4;
      [-1, 1].forEach((dir, i) => {
        ctx.beginPath(); ctx.arc(cx + dir * 60, cy - 30 + i * 40, 8, 0, Math.PI * 2); ctx.stroke();
      });
    }
  },

  // ==========================================================================
  // 第三阶段（关卡 21~30）：高级艺术绘画（油画、水墨、彩铅、风景、人物、静物、光影与纹理）
  // ==========================================================================
  {
    id: 21,
    stage: 3,
    title: '油画落日远山 (Sunset Oil Painting)',
    difficulty: 4,
    category: '风景艺术',
    tags: ['色彩渐变', '冷暖对比', '剪影'],
    desc: '体验大师级油画冷暖色彩渐变，橘红夕阳天空与深紫色远山剪影的交织。',
    targetColor: '#FF9500',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      // 天空渐变
      const grad = ctx.createLinearGradient(0, cy - 150, 0, cy + 50);
      grad.addColorStop(0, '#AF52DE'); grad.addColorStop(0.5, '#FF2D55'); grad.addColorStop(1, '#FFCC00');
      ctx.fillStyle = grad; ctx.fillRect(cx - 160, cy - 150, 320, 200);
      // 落日
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx, cy - 40, 35, 0, Math.PI * 2); ctx.fill();
      // 远山剪影
      ctx.fillStyle = '#1C1C1E';
      ctx.beginPath(); ctx.moveTo(cx - 160, cy + 50);
      ctx.lineTo(cx - 100, cy - 20); ctx.lineTo(cx - 30, cy + 20);
      ctx.lineTo(cx + 60, cy - 50); ctx.lineTo(cx + 160, cy + 30);
      ctx.lineTo(cx + 160, cy + 150); ctx.lineTo(cx - 160, cy + 150); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.strokeRect(cx - 160, cy - 150, 320, 300);
    }
  },
  {
    id: 22,
    stage: 3,
    title: '国风水墨清竹 (Ink Bamboo)',
    difficulty: 4,
    category: '国风水墨',
    tags: ['浓淡干湿', '竹节运笔', '意境'],
    desc: '传统东方水墨意境，重在笔墨浓淡与竹节挺拔相连的顿挫书法运笔。',
    targetColor: '#333333',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#1C1C1E'; ctx.lineCap = 'round';
      // 主竹竿 (粗犷有力)
      ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(cx - 40, cy + 160); ctx.lineTo(cx - 20, cy + 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 18, cy + 30); ctx.lineTo(cx, cy - 80); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 2, cy - 90); ctx.lineTo(cx + 20, cy - 180); ctx.stroke();
      // 竹节浓墨点缀
      ctx.lineWidth = 6;
      [-85, 35].forEach(y => { ctx.beginPath(); ctx.moveTo(cx - 25, cy + y); ctx.lineTo(cx + 15, cy + y + 5); ctx.stroke(); });
      // 竹叶 (撇捺剑叶)
      ctx.fillStyle = '#2C3E50';
      [[cx, cy - 60], [cx - 30, cy], [cx + 40, cy + 80]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.ellipse(x + 40, y - 20, 45, 10, -0.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - 40, y + 10, 35, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      });
    }
  },
  {
    id: 23,
    stage: 3,
    title: '彩铅写实百合 (Colored Pencil Flower)',
    difficulty: 4,
    category: '静物花卉',
    tags: ['层叠花瓣', '细致排线', '优雅'],
    desc: '彩铅排线表现百合花瓣的优美弧度与自然翻卷，体会花蕊细密触感。',
    targetColor: '#AF52DE',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#5856D6'; ctx.lineWidth = 5; ctx.fillStyle = '#F2E6FF';
      // 6片辐射花瓣
      for (let i = 0; i < 6; i++) {
        const angle = i * 60 * Math.PI / 180;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-40, -60, -30, -140, 0, -160); ctx.bezierCurveTo(30, -140, 40, -60, 0, 0);
        ctx.fill(); ctx.stroke();
        // 花瓣中心脉络排线
        ctx.strokeStyle = '#AF52DE'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -120); ctx.stroke();
        ctx.restore();
      }
      // 花蕊
      ctx.fillStyle = '#FFCC00'; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8B572A'; ctx.lineWidth = 4; ctx.stroke();
    }
  },
  {
    id: 24,
    stage: 3,
    title: '雄伟层峦山水 (Mountain Landscape)',
    difficulty: 4,
    category: '风景艺术',
    tags: ['空间透视', '明暗阴影', '长卷'],
    desc: '通过前、中、后景三层山峦的深浅着色，营造深邃壮阔的空间透视感。',
    targetColor: '#007AFF',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 5;
      // 后景深灰山
      ctx.fillStyle = '#C7C7CC';
      ctx.beginPath(); ctx.moveTo(cx - 160, cy + 120); ctx.lineTo(cx - 80, cy - 80); ctx.lineTo(cx + 40, cy + 120); ctx.fill(); ctx.stroke();
      // 中景青色山
      ctx.fillStyle = '#5856D6';
      ctx.beginPath(); ctx.moveTo(cx - 40, cy + 120); ctx.lineTo(cx + 60, cy - 40); ctx.lineTo(cx + 160, cy + 120); ctx.fill(); ctx.stroke();
      // 前景翠绿山
      ctx.fillStyle = '#007AFF';
      ctx.beginPath(); ctx.moveTo(cx - 160, cy + 120); ctx.lineTo(cx - 50, cy); ctx.lineTo(cx + 80, cy + 120); ctx.fill(); ctx.stroke();
      // 底部波浪水面
      ctx.strokeStyle = '#007AFF'; ctx.lineWidth = 3;
      for (let i = -140; i <= 140; i += 40) {
        ctx.beginPath(); ctx.moveTo(cx + i, cy + 140); ctx.quadraticCurveTo(cx + i + 20, cy + 130, cx + i + 40, cy + 140); ctx.stroke();
      }
    }
  },
  {
    id: 25,
    stage: 3,
    title: '古典艺术肖像 (Classic Portrait)',
    difficulty: 5,
    category: '人物素描',
    tags: ['三庭五眼', '立体结构', '侧脸'],
    desc: '高级人物素描造型，把握面部额头、高鼻梁与下颌骨的精准解剖结构。',
    targetColor: '#8B572A',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#333'; ctx.lineWidth = 5; ctx.fillStyle = '#F5E6D3';
      // 优美侧脸轮廓
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 120);
      ctx.quadraticCurveTo(cx + 60, cy - 100, cx + 60, cy - 40); // 额头
      ctx.lineTo(cx + 40, cy - 20); // 山根
      ctx.lineTo(cx + 80, cy + 20); // 鼻尖
      ctx.lineTo(cx + 50, cy + 40); // 人中与嘴唇
      ctx.lineTo(cx + 65, cy + 60); // 下巴
      ctx.lineTo(cx + 20, cy + 100); // 颌骨
      ctx.lineTo(cx - 60, cy + 120); // 颈部
      ctx.lineTo(cx - 60, cy - 120);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 眼睛与修长眉毛
      ctx.beginPath(); ctx.arc(cx + 25, cy - 10, 8, 0, Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10, cy - 25); ctx.quadraticCurveTo(cx + 35, cy - 35, cx + 55, cy - 25); ctx.stroke();
    }
  },
  {
    id: 26,
    stage: 3,
    title: '光影静物盛宴 (Still Life Fruit)',
    difficulty: 5,
    category: '静物光影',
    tags: ['高光与阴影', '质感表现', '陶罐'],
    desc: '古典高光与投影表现，综合练习陶罐的高反光质感与粗糙台面的对比。',
    targetColor: '#A2845E',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2 + 20;
      // 桌面投影
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(cx, cy + 100, 140, 30, 0, 0, Math.PI * 2); ctx.fill();
      // 陶罐主形
      ctx.fillStyle = '#A2845E'; ctx.strokeStyle = '#333'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy + 20, 80, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 瓶颈与口
      ctx.beginPath(); ctx.rect(cx - 30, cy - 90, 60, 40); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy - 90, 40, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 高光白色反光
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(cx - 35, cy, 15, 40, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    id: 27,
    stage: 3,
    title: '赛博霓虹都市 (Cyberpunk City)',
    difficulty: 5,
    category: '科幻场景',
    tags: ['透视网格', '霓虹发光', '密集构图'],
    desc: '一点透视高楼林立，搭配高饱和霓虹蓝紫发光特效，极具未来科幻冲击力。',
    targetColor: '#007AFF',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.fillStyle = '#111'; ctx.fillRect(cx - 160, cy - 160, 320, 320);
      // 霓虹摩天大楼
      const buildings = [
        [-150, 100, '#FF2D55'], [-90, 160, '#007AFF'], [-20, 220, '#FF9500'],
        [60, 180, '#34C759'], [120, 130, '#AF52DE']
      ];
      buildings.forEach(([x, hB, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath(); ctx.rect(cx + x, cy + 160 - hB, 50, hB); ctx.fill(); ctx.stroke();
        // 窗户点缀
        ctx.fillStyle = col;
        for (let wy = cy + 170 - hB; wy < cy + 150; wy += 20) {
          ctx.fillRect(cx + x + 10, wy, 8, 10); ctx.fillRect(cx + x + 30, wy, 8, 10);
        }
      });
    }
  },
  {
    id: 28,
    stage: 3,
    title: '奇幻神话飞龙 (Fantasy Dragon)',
    difficulty: 5,
    category: '奇幻生物',
    tags: ['复杂纹路', '张力翼膜', '霸气'],
    desc: '巨龙张开充满张力的带角翼膜，复杂鳞片纹路与蜿蜒龙尾的终极考验。',
    targetColor: '#FF3B30',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.fillStyle = '#FF3B30';
      // 龙身与尾巴蜿蜒
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy + 80);
      ctx.bezierCurveTo(cx - 100, cy + 140, cx - 140, cy - 20, cx - 60, cy - 60);
      ctx.bezierCurveTo(cx - 20, cy - 80, cx, cy - 120, cx + 40, cy - 80);
      ctx.bezierCurveTo(cx + 80, cy - 40, cx + 20, cy + 40, cx + 80, cy + 100);
      ctx.lineTo(cx + 40, cy + 120);
      ctx.fill(); ctx.stroke();
      // 巨大蝙蝠龙翼
      ctx.fillStyle = '#FF9500';
      [-1, 1].forEach(dir => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 60);
        ctx.lineTo(cx + dir * 150, cy - 130);
        ctx.quadraticCurveTo(cx + dir * 120, cy - 20, cx + dir * 60, cy);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
    }
  },
  {
    id: 29,
    stage: 3,
    title: '深邃海洋蓝鲸 (Ocean Whale)',
    difficulty: 5,
    category: '自然海洋',
    tags: ['庞大体量', '肚皮褶皱', '深蓝'],
    desc: '表现地球最大生物的宁静庞大感，细致刻画腹部纵向褶皱与喷水细节。',
    targetColor: '#007AFF',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.fillStyle = '#007AFF';
      // 巨大巨鲸身躯
      ctx.beginPath();
      ctx.moveTo(cx - 160, cy + 20);
      ctx.bezierCurveTo(cx - 100, cy - 80, cx + 80, cy - 60, cx + 160, cy - 20);
      ctx.lineTo(cx + 180, cy - 60); ctx.lineTo(cx + 180, cy + 40); ctx.lineTo(cx + 160, cy);
      ctx.bezierCurveTo(cx + 60, cy + 80, cx - 100, cy + 80, cx - 160, cy + 20);
      ctx.fill(); ctx.stroke();
      // 腹部白纹褶皱
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
      for (let y = cy + 10; y <= cy + 40; y += 10) {
        ctx.beginPath(); ctx.moveTo(cx - 120, y); ctx.quadraticCurveTo(cx, y + 15, cx + 80, y - 5); ctx.stroke();
      }
      // 喷水注
      ctx.strokeStyle = '#5856D6'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 60, cy - 60); ctx.quadraticCurveTo(cx - 80, cy - 120, cx - 110, cy - 130); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 55, cy - 60); ctx.quadraticCurveTo(cx - 40, cy - 120, cx - 20, cy - 130); ctx.stroke();
    }
  },
  {
    id: 30,
    stage: 3,
    title: '梵高璀璨星空 (Starry Night)',
    difficulty: 5,
    category: '大师向致敬',
    tags: ['旋转笔触', '梵高黄蓝', '巅峰之作'],
    desc: '全系统第30关终极压轴考核！体会印象派后现代大师旋转奔放的绝美笔触与色彩。',
    targetColor: '#FFCC00',
    gridSize: 30,
    render: (ctx, w, h) => {
      const cx = w / 2, cy = h / 2;
      // 深蓝夜空底色
      ctx.fillStyle = '#1C1C1E'; ctx.fillRect(cx - 160, cy - 160, 320, 320);
      // 旋转星云笔触
      const colors = ['#007AFF', '#FFCC00', '#FFF', '#5856D6'];
      for (let r = 20; r <= 120; r += 20) {
        ctx.strokeStyle = colors[(r / 20) % colors.length];
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy - 20, r, 0, Math.PI * 1.5);
        ctx.stroke();
      }
      // 闪耀星星
      ctx.fillStyle = '#FFCC00';
      [[-100, -100], [100, -100], [120, 40], [-120, 60]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(cx + x, cy + y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.stroke();
      });
      // 前景柏树黑色剪影
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.moveTo(cx - 140, cy + 160);
      ctx.quadraticCurveTo(cx - 120, cy, cx - 110, cy - 80);
      ctx.quadraticCurveTo(cx - 90, cy, cx - 70, cy + 160);
      ctx.fill();
    }
  }
];
