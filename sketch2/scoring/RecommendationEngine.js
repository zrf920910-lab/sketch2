/**
 * ============================================================================
 * AI智能简笔画临摹训练系统 - 智能建议指导生成器 (Recommendation Engine)
 * AI Smart Stick-Figure Copying & Drawing Training System - Recommendation Module
 * ============================================================================
 * 负责根据AI评估出的多维度指标分项，利用专家诊断规则为用户生成
 * 个性化、建设性的绘画技巧建议与练习指导语，帮助用户有针对性地改进画工。
 */

export class RecommendationEngine {
  /**
   * 生成智能建议文案数组
   * @param {Object} breakdown 评分分项数据 { lineScore, structureScore, colorScore, completionRate }
   * @param {Object} levelData 当前关卡配置元数据
   */
  static generateAdvice(breakdown, levelData) {
    const suggestions = [];
    const { lineScore, structureScore, colorScore, completionRate } = breakdown;

    // 1. 完成度指导
    if (completionRate < 70) {
      suggestions.push('当前画面完成度仍有所欠缺，请仔细核对是否遗漏了原图的部分基础线条或底色填充。');
    } else if (completionRate > 125) {
      suggestions.push('画面中出现了较多原图没有的额外笔触或飞线，建议保持画面简洁纯粹。');
    }

    // 2. 线条与运笔指导
    if (lineScore < 75) {
      if (levelData && levelData.stage === 1) {
        suggestions.push('建议在绘制长弧线与大圆时保持手腕平稳，尝试一气呵成，避免多次断笔接线产生断层。');
      } else {
        suggestions.push('建议加强轮廓线条的准确性与流畅度，可尝试开启左侧辅助网格作对比参考。');
      }
    } else if (lineScore >= 90) {
      suggestions.push('太棒了！你的线条行云流水且转折极其准确，运笔力度非常成熟！');
    }

    // 3. 结构与比例透视指导
    if (structureScore < 78) {
      suggestions.push('建议提高物体的整体构图比例协调性，注意观察原图的高宽比与核心定位拐点位置。');
    } else if (structureScore >= 92) {
      suggestions.push('结构解剖与形体透视把握堪称完美，物体重心与尺寸缩放十分精准！');
    }

    // 4. 色彩与填充指导 (针对第二、三阶段)
    if (levelData && levelData.stage >= 2) {
      if (colorScore < 80) {
        suggestions.push('建议对照预设调色板或使用吸管工具选择更贴吻的色彩，注意阴暗渐变的均匀铺设。');
      } else if (colorScore >= 90) {
        suggestions.push('色彩搭配和谐且饱和度控制得当，很好地还原了原图的光影氛围！');
      }
    }

    // 兜底鼓舞文案
    if (suggestions.length === 0) {
      suggestions.push('你的临摹已经达到了非常专业的水准，建议尝试下一关更高难度的挑战！');
    }

    return suggestions;
  }

  /**
   * 根据综合分数计算五星评级 (★★★★★)
   */
  static calculateStars(totalScore) {
    if (totalScore >= 92) return 5;
    if (totalScore >= 82) return 4;
    if (totalScore >= 70) return 3;
    if (totalScore >= 58) return 2;
    return 1;
  }
}
