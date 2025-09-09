<script lang="ts">
  import { onMount } from "svelte";
  import type { Rules, AnalysisResult } from "./analyzer";
  import { analyzeWord, computeImpressionScores, generateImpressionComment } from "./analyzer";

  let rules: Rules | null = null;
  let input = "";
  let result: AnalysisResult | null = null;
  let axes = { bright: 0, heavy: 0, soft: 0 };
  let impressionComment = "";

  onMount(async () => {
    const res = await fetch("/rules.json");
    rules = await res.json();
  });

  function handleAnalyze() {
    if (!rules || input.trim() === "") return;
    result = analyzeWord(input.trim(), rules);
    axes = computeImpressionScores(result.details);
    impressionComment = generateImpressionComment(axes);
  }

  // レーダーチャート用座標計算
  function radarCoordinates(score: number, index: number, max = 5) {
    const angle = (Math.PI * 2 / 3) * index - Math.PI / 2; // 3軸
    const radius = (score / max) * 60;
    return [100 + radius * Math.cos(angle), 100 + radius * Math.sin(angle)];
  }
</script>

<main class="p-6 max-w-lg mx-auto font-sans">
  <h1 class="text-2xl font-bold mb-4 text-center">音象徴 診断アプリ（印象軸レーダー）</h1>

  <div class="flex gap-2 mb-4">
    <input
      type="text"
      bind:value={input}
      placeholder="ひらがなで入力してください"
      class="flex-1 border p-2 rounded"
    />
    <button
      on:click={handleAnalyze}
      class="px-4 py-2 bg-blue-500 text-white rounded shadow hover:bg-blue-600 transition-colors"
    >
      診断
    </button>
  </div>

  {#if result}
    <!-- 総合コメント -->
    <div class="p-4 mb-4 rounded shadow bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 animate-fade-in">
      <h2 class="text-xl font-semibold mb-2">総合診断コメント</h2>
      <p>{impressionComment}</p>
    </div>

    <!-- レーダーチャート -->
    <div class="p-4 rounded shadow bg-white animate-fade-in mb-4">
      <h2 class="text-lg font-semibold mb-2">印象軸レーダーチャート</h2>
      <svg width="200" height="200">
        <!-- 軸線 -->
        <line x1="100" y1="100" x2="100" y2="40" stroke="#ccc" />
        <line x1="100" y1="100" x2="160" y2="160" stroke="#ccc" />
        <line x1="100" y1="100" x2="40" y2="160" stroke="#ccc" />

        <!-- レーダー多角形 -->
        <polygon
          points={Object.values(axes)
            .map((score, i) => radarCoordinates(score, i).join(","))
            .join(" ")}
          fill="rgba(100,149,237,0.5)"
          stroke="#6495ED"
          stroke-width="2"
        />

        <!-- ラベル -->
        <text x="100" y="30" text-anchor="middle" font-size="12" fill="#333">明るさ</text>
        <text x="170" y="170" text-anchor="middle" font-size="12" fill="#333">重さ</text>
        <text x="30" y="170" text-anchor="middle" font-size="12" fill="#333">柔らかさ</text>
      </svg>
    </div>

    <!-- 詳細スコアタグ -->
    <div class="p-4 rounded shadow bg-gray-50 animate-fade-in">
      <h2 class="text-lg font-semibold mb-2">詳細スコア（タグ表示）</h2>
      {#each Object.entries(result.details) as [category, words]}
        <div class="mb-2">
          <strong class="block mb-1">{category}</strong>
          <div class="flex flex-wrap gap-2">
            {#each words as word}
              <span class="px-2 py-1 rounded text-sm font-medium bg-blue-100">{word}</span>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</main>

<style>
  body { font-family: sans-serif; }
  .animate-fade-in { animation: fadeIn 0.5s ease forwards; }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
