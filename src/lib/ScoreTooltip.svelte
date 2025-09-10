<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import type { CategoryScore } from '../analyzer';
  import { getCategoryLabel, getRuleLabel } from './labels';
  import { onMount } from 'svelte';

  export let categoryScore: CategoryScore;
  export let visible: boolean = false;
  export let x: number = 0;
  export let y: number = 0;
  export let containerWidth: number = 0;
  export let containerHeight: number = 0;

  let tooltipElement: HTMLElement;
  let viewportWidth = 0;
  let viewportHeight = 0;
  
  onMount(() => {
    const updateViewportSize = () => {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
    };
    
    updateViewportSize();
    window.addEventListener('resize', updateViewportSize);
    
    return () => {
      window.removeEventListener('resize', updateViewportSize);
    };
  });

  // ツールチップの位置調整（ビューポート基準 + 実際のサイズ取得）
  $: tooltipX = (() => {
    if (!viewportWidth) return x;
    
    // 実際の要素サイズを取得
    const actualWidth = tooltipElement?.offsetWidth || (viewportWidth <= 480 ? 280 : 320);
    const padding = 16;
    const minPadding = 8; // 最小マージン
    
    // 画面からはみ出さないよう調整
    let calculatedX = x + padding;
    
    // 右端チェック
    if (calculatedX + actualWidth + minPadding > viewportWidth) {
      calculatedX = x - actualWidth - padding;
    }
    
    // 左端チェック
    if (calculatedX < minPadding) {
      calculatedX = minPadding;
    }
    
    return calculatedX;
  })();

  $: tooltipY = (() => {
    if (!viewportHeight) return y;
    
    // 実際の要素サイズを取得
    const actualHeight = tooltipElement?.offsetHeight || 280; // 最大想定高さ
    const padding = 16;
    const minPadding = 8;
    
    let calculatedY = y + padding;
    
    // 下端チェック
    if (calculatedY + actualHeight + minPadding > viewportHeight) {
      calculatedY = y - actualHeight - padding;
    }
    
    // 上端チェック
    if (calculatedY < minPadding) {
      calculatedY = minPadding;
    }
    
    return calculatedY;
  })();

  // ラベル変換は共通ユーティリティ（labels.ts）から import

  // 適用ルールの分類
  $: rulesByType = (() => {
    const consonantRules: string[] = [];
    const vowelRules: string[] = [];
    const structuralRules: string[] = [];

    categoryScore.appliedRules.forEach(rule => {
      if (rule.startsWith('子音-')) {
        consonantRules.push(rule.replace('子音-', ''));
      } else if (rule.startsWith('母音-')) {
        vowelRules.push(rule.replace('母音-', ''));
      } else {
        structuralRules.push(getRuleLabel(rule));
      }
    });

    return { consonantRules, vowelRules, structuralRules };
  })();

  // スコアの割合計算
  $: scorePercentage = (categoryScore.score / categoryScore.maxScore) * 100;

  // スコアレベルの判定
  $: scoreLevel = (() => {
    const percentage = scorePercentage;
    if (percentage >= 80) return 'very-high';
    if (percentage >= 60) return 'high';
    if (percentage >= 40) return 'medium';
    if (percentage >= 20) return 'low';
    return 'very-low';
  })();

  // レベル別の説明
  const levelDescriptions: Record<string, string> = {
    'very-high': '非常に強い',
    'high': '強い',
    'medium': '中程度',
    'low': '弱い',
    'very-low': '非常に弱い'
  };

  function formatScore(score: number): string {
    return score.toFixed(2);
  }

  function formatPercentage(percentage: number): string {
    return percentage.toFixed(1);
  }
</script>

{#if visible}
  <div
    class="tooltip-container"
    style="left: {tooltipX}px; top: {tooltipY}px;"
    transition:fly="{{ y: 10, duration: 200 }}"
  >
    <div class="tooltip-content level-{scoreLevel}" bind:this={tooltipElement}>
      <!-- ヘッダー -->
      <div class="tooltip-header">
        <h3 class="category-title">
          {getCategoryLabel(categoryScore.category)}
        </h3>
        <div class="score-badge">
          {formatPercentage(scorePercentage)}%
        </div>
      </div>

      <!-- スコア詳細 -->
      <div class="score-details">
        <div class="score-row">
          <span class="label">レベル:</span>
          <span class="value level-indicator level-{scoreLevel}">
            {levelDescriptions[scoreLevel]}
          </span>
        </div>
        <div class="score-row">
          <span class="label">実際スコア:</span>
          <span class="value">{formatScore(categoryScore.score)}</span>
        </div>
        <div class="score-row">
          <span class="label">最大スコア:</span>
          <span class="value">{formatScore(categoryScore.maxScore)}</span>
        </div>
        <div class="score-row">
          <span class="label">信頼度:</span>
          <span class="value">{formatPercentage(categoryScore.confidence * 100)}%</span>
        </div>
      </div>

      <!-- 寄与音素 -->
      {#if rulesByType.consonantRules.length > 0 || rulesByType.vowelRules.length > 0}
        <div class="contributing-sounds">
          <h4>寄与音素</h4>
          
          {#if rulesByType.consonantRules.length > 0}
            <div class="sound-group">
              <span class="sound-type">子音:</span>
              <div class="sound-tags">
                {#each rulesByType.consonantRules as consonant}
                  <span class="sound-tag consonant">{consonant}</span>
                {/each}
              </div>
            </div>
          {/if}
          
          {#if rulesByType.vowelRules.length > 0}
            <div class="sound-group">
              <span class="sound-type">母音:</span>
              <div class="sound-tags">
                {#each rulesByType.vowelRules as vowel}
                  <span class="sound-tag vowel">{vowel}</span>
                {/each}
              </div>
            </div>
          {/if}
        </div>
      {/if}

      <!-- 構造的要因 -->
      {#if rulesByType.structuralRules.length > 0}
        <div class="structural-factors">
          <h4>構造的要因</h4>
          <div class="factor-list">
            {#each rulesByType.structuralRules as rule}
              <span class="factor-tag">{rule}</span>
            {/each}
          </div>
        </div>
      {/if}

      <!-- 学術的根拠 -->
      <div class="academic-note">
        <p class="note-text">
          この分析は音韻学・音響学の研究に基づいています。
          音素の音響特性と印象の相関関係を数値化しています。
        </p>
      </div>

      <!-- 矢印 -->
      <div class="tooltip-arrow"></div>
    </div>
  </div>
{/if}

<style>
  .tooltip-container {
    position: fixed;
    z-index: 1000;
    pointer-events: none;
  }

  .tooltip-content {
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    border: 1px solid #e5e7eb;
    padding: 16px;
    min-width: 280px;
    max-width: 320px;
    font-family: 'Hiragino Sans', 'Yu Gothic', sans-serif;
    font-size: 12px;
    line-height: 1.4;
  }

  .tooltip-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f3f4f6;
  }

  .category-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #1f2937;
  }

  .score-badge {
    background: #3b82f6;
    color: white;
    padding: 4px 8px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 12px;
  }

  .level-very-high .score-badge { background: #dc2626; }
  .level-high .score-badge { background: #ea580c; }
  .level-medium .score-badge { background: #d97706; }
  .level-low .score-badge { background: #65a30d; }
  .level-very-low .score-badge { background: #6b7280; }

  .score-details {
    margin-bottom: 12px;
  }

  .score-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 4px;
  }

  .score-row .label {
    color: #6b7280;
    font-weight: 500;
  }

  .score-row .value {
    color: #1f2937;
    font-weight: 600;
  }

  .level-indicator {
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 11px;
  }

  .level-indicator.level-very-high { background: #fecaca; color: #dc2626; }
  .level-indicator.level-high { background: #fed7aa; color: #ea580c; }
  .level-indicator.level-medium { background: #fef3c7; color: #d97706; }
  .level-indicator.level-low { background: #dcfce7; color: #65a30d; }
  .level-indicator.level-very-low { background: #f3f4f6; color: #6b7280; }

  .contributing-sounds,
  .structural-factors {
    margin-bottom: 12px;
  }

  .contributing-sounds h4,
  .structural-factors h4 {
    margin: 0 0 6px 0;
    font-size: 12px;
    font-weight: 600;
    color: #374151;
  }

  .sound-group {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 4px;
  }

  .sound-type {
    font-weight: 500;
    color: #6b7280;
    white-space: nowrap;
    min-width: 35px;
  }

  .sound-tags,
  .factor-list {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
  }

  .sound-tag,
  .factor-tag {
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 500;
    border: 1px solid transparent;
  }

  .sound-tag.consonant {
    background: #dbeafe;
    color: #1e40af;
    border-color: #bfdbfe;
  }

  .sound-tag.vowel {
    background: #fef3c7;
    color: #d97706;
    border-color: #fde68a;
  }

  .factor-tag {
    background: #f3e8ff;
    color: #7c3aed;
    border-color: #ddd6fe;
  }

  .academic-note {
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid #f3f4f6;
  }

  .note-text {
    margin: 0;
    font-size: 10px;
    color: #6b7280;
    font-style: italic;
    line-height: 1.3;
  }

  .tooltip-arrow {
    position: absolute;
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 6px solid white;
    top: -6px;
    left: 20px;
  }

  /* ダークモード対応 */
  @media (prefers-color-scheme: dark) {
    .tooltip-content {
      background: #1f2937;
      border-color: #374151;
      color: #e5e5e5;
    }

    .category-title {
      color: #f9fafb;
    }

    .score-row .label {
      color: #9ca3af;
    }

    .score-row .value {
      color: #e5e5e5;
    }

    .contributing-sounds h4,
    .structural-factors h4 {
      color: #f3f4f6;
    }

    .sound-type {
      color: #9ca3af;
    }

    .sound-tag.consonant {
      background: #1e3a8a;
      color: #93c5fd;
      border-color: #3b82f6;
    }

    .sound-tag.vowel {
      background: #92400e;
      color: #fbbf24;
      border-color: #f59e0b;
    }

    .factor-tag {
      background: #581c87;
      color: #c4b5fd;
      border-color: #8b5cf6;
    }

    .academic-note {
      border-top-color: #374151;
    }

    .note-text {
      color: #9ca3af;
    }

    .tooltip-arrow {
      border-bottom-color: #1f2937;
    }
  }

  /* アニメーション */
  .tooltip-content {
    animation: tooltipFadeIn 0.2s ease-out;
  }

  @keyframes tooltipFadeIn {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  /* レスポンシブ調整 */
  @media (max-width: 480px) {
    .tooltip-content {
      min-width: 240px;
      max-width: 280px;
      padding: 12px;
      font-size: 11px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .category-title {
      font-size: 13px;
    }

    .sound-tag,
    .factor-tag {
      font-size: 9px;
      padding: 1px 4px;
    }

    .note-text {
      font-size: 9px;
    }
  }
  
  /* 極小画面対応 */
  @media (max-width: 360px) {
    .tooltip-content {
      min-width: 220px;
      max-width: 260px;
      padding: 10px;
      font-size: 10px;
    }
    
    .category-title {
      font-size: 12px;
    }
    
    .score-badge {
      font-size: 10px;
      padding: 3px 6px;
    }
  }
</style>