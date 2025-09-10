<script lang="ts">
  import { onMount } from "svelte";
  import type {
    Rules,
    SoundAnalysisResult,
    ExtendedRules,
    ExtendedAnalysisResult,
    AnalysisError,
  } from "./analyzer";
  import {
    analyzeSound,
    analyzeWord,
    validateRules,
    safeAnalyzeWord,
    fallbackAnalysis,
    getUserFriendlyErrorMessage,
    logAnalysisEvent,
    systemDiagnostics,
  } from "./analyzer";
  import TextInput from "./lib/TextInput.svelte";
  import RadarChart from "./lib/RadarChart.svelte";
  import ScoreDisplay from "./lib/ScoreDisplay.svelte";
  import { getCategoryLabel } from "./lib/labels";

  let rules: ExtendedRules | null = null;
  let input = "";
  let analysisResult: SoundAnalysisResult | null = null;
  let scoringResult: ExtendedAnalysisResult | null = null;
  let isAnalyzing = false;
  let errorMessage = "";
  let systemStatus: "healthy" | "warning" | "error" = "healthy";
  let fallbackMode = false;
  let lastAnalysisError: AnalysisError | null = null;

  onMount(async () => {
    try {
      logAnalysisEvent("APP_INIT_START");

      // システム診断
      const diagnostics = systemDiagnostics();
      systemStatus = diagnostics.status;

      if (diagnostics.status === "warning") {
        console.warn("System performance warning:", diagnostics.details);
      }

      const rulesPath = "/sound_symbolism/rules.json";
      const res = await fetch(rulesPath);
      if (!res.ok) throw new Error("ルールファイルの読み込みに失敗しました");

      const loadedRules = await res.json();

      // ルール検証
      const rulesValidation = validateRules(loadedRules);
      if (!rulesValidation.isValid) {
        throw new Error(`ルールファイルが無効です: ${rulesValidation.error}`);
      }

      rules = loadedRules;
      logAnalysisEvent("APP_INIT_SUCCESS", {
        hasScoring: !!rules.scoring,
        systemStatus: diagnostics.status,
      });
    } catch (error) {
      console.error("Failed to load rules:", error);
      logAnalysisEvent("APP_INIT_ERROR", { error: error.message });

      systemStatus = "error";
      errorMessage =
        error instanceof Error
          ? error.message
          : "ルールファイルの読み込みに失敗しました。ページを再読み込みしてください。";
    }
  });

  async function handleAnalyze(text: string) {
    if (!rules || !text.trim()) return;

    isAnalyzing = true;
    errorMessage = "";
    lastAnalysisError = null;
    fallbackMode = false;

    try {
      logAnalysisEvent("ANALYSIS_START", { text: text.slice(0, 20) + "..." });

      // 少し遅延を追加してリアルタイム感を演出
      await new Promise((resolve) => setTimeout(resolve, 150));

      // 安全な分析を試行
      const safeAnalysis = safeAnalyzeWord(text.trim(), rules, false);

      if (safeAnalysis.error) {
        // エラーが発生した場合、フォールバック分析を使用
        lastAnalysisError = safeAnalysis.error;
        errorMessage = getUserFriendlyErrorMessage(safeAnalysis.error);

        // 軽微なエラーの場合はフォールバック分析を実行
        if (
          safeAnalysis.error.code === "INVALID_INPUT" &&
          text.trim().length > 0
        ) {
          try {
            const fallbackResult = fallbackAnalysis(text.trim());
            analysisResult = {
              ...fallbackResult,
              summary: fallbackResult.summary + "（簡易分析モード）",
              impressionScores: {
                bright: 0.5,
                heavy: 0.5,
                soft: 0.5,
                sharp: 0.5,
                light: 0.5,
              },
              confidence: 0.3,
            } as SoundAnalysisResult;

            fallbackMode = true;
            errorMessage = ""; // フォールバック成功時はエラーメッセージをクリア
            logAnalysisEvent("FALLBACK_ANALYSIS_SUCCESS");
          } catch (fallbackError) {
            console.error("Fallback analysis failed:", fallbackError);
            analysisResult = null;
          }
        } else {
          analysisResult = null;
        }

        scoringResult = null;
      } else {
        // 通常の分析が成功
        analysisResult = analyzeSound(text.trim(), rules);

        // スコアリング分析（利用可能な場合）
        if (rules.scoring) {
          try {
            const scoringAnalysis = safeAnalyzeWord(text.trim(), rules, true);
            if (
              scoringAnalysis.result &&
              "scoring" in scoringAnalysis.result &&
              scoringAnalysis.result.scoring
            ) {
              scoringResult = scoringAnalysis.result as ExtendedAnalysisResult;
              logAnalysisEvent("SCORING_ANALYSIS_SUCCESS");
            } else {
              scoringResult = null;
              logAnalysisEvent("SCORING_ANALYSIS_SKIPPED");
            }
          } catch (scoringError) {
            console.warn("Scoring analysis failed:", scoringError);
            scoringResult = null;
            logAnalysisEvent("SCORING_ANALYSIS_ERROR", {
              error: scoringError.message,
            });
          }
        } else {
          scoringResult = null;
        }

        logAnalysisEvent("ANALYSIS_SUCCESS");
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      logAnalysisEvent("ANALYSIS_ERROR", { error: error.message });

      errorMessage =
        "予期しないエラーが発生しました。しばらく時間をおいて再度お試しください。";
      analysisResult = null;
      scoringResult = null;
      systemStatus = "error";
    } finally {
      isAnalyzing = false;
    }
  }

  function handleInputChange(value: string) {
    input = value;
  }

  function handleAnalyzeEvent(value: string) {
    handleAnalyze(value);
  }

  function getTopCategory(categoryScores) {
    if (!categoryScores || categoryScores.length === 0) return "";
    // score / maxScore で正規化して比較
    const topCategory = categoryScores.reduce((max, cat) => {
      const normScore = cat.score / cat.maxScore;
      const maxNormScore = max.score / max.maxScore;
      return normScore > maxNormScore ? cat : max;
    });
    return getCategoryLabel(topCategory.category); // 日本語カテゴリ名を返す
  }
</script>

<div class="app-container">
  <!-- Header -->
  <header class="app-header">
    <h1 class="app-title">音象徴分析アプリ</h1>
    <p class="app-subtitle">ひらがな・カタカナの音の印象を5軸で分析</p>

    <!-- システム状態インジケーター -->
    {#if systemStatus !== "healthy"}
      <div
        class="system-status"
        class:warning={systemStatus === "warning"}
        class:error={systemStatus === "error"}
      >
        {#if systemStatus === "warning"}
          ⚠️ システムパフォーマンスに問題があります
        {:else if systemStatus === "error"}
          ❌ システムエラーが発生しています
        {/if}
      </div>
    {/if}
  </header>

  <!-- Error Message -->
  {#if errorMessage}
    <div class="error-message">
      <p>{errorMessage}</p>
    </div>
  {/if}

  <!-- フォールバックモード通知 -->
  {#if fallbackMode}
    <div class="fallback-notice">
      <p>
        📝
        簡易分析モードで表示しています。より詳細な分析のためにひらがな・カタカナのみを入力してください。
      </p>
    </div>
  {/if}

  <!-- Main Content -->
  <main class="main-content">
    <!-- Input Section -->
    <section class="input-section">
      <TextInput
        bind:value={input}
        onInput={handleInputChange}
        onAnalyze={handleAnalyzeEvent}
        placeholder="ひらがな・カタカナを入力してください"
        maxLength={20}
      />
    </section>

    <!-- Loading State -->
    {#if isAnalyzing}
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <p>分析中...</p>
      </div>
    {/if}

    <!-- Results Section -->
    {#if analysisResult && !isAnalyzing}
      <section class="results-section">
        <!-- Summary Comment -->
        <div class="summary-card card">
          <h2>総合印象</h2>

          <!-- 1. 分析サマリー (analysisResult) -->
          {#if analysisResult}
            <div class="summary-block">
              <h3>分析サマリー</h3>
              <p class="summary-text">{analysisResult.summary}</p>
            </div>
          {/if}

          <!-- 2. スコア概要 (scoringResult) -->
          {#if scoringResult && scoringResult.scoring}
            <div class="summary-block">
              <h3>スコア概要</h3>
              <p class="summary-text">
                総合スコアは <strong
                  >{Math.round(
                    scoringResult.scoring.normalizedScore * 100,
                  )}</strong
                >
                点です。
                {#if scoringResult.scoring.categoryScores.length > 0}
                  {`特に「${getTopCategory(scoringResult.scoring.categoryScores)}」の印象が強く出ています。`}
                {/if}
              </p>
              <p class="summary-text">
                {scoringResult.summary}
              </p>
            </div>
          {/if}

          <!-- 信頼度表示 (共通化) -->
          <div class="confidence-indicator">
            <span class="confidence-label">信頼度:</span>
            <div class="confidence-bar">
              <div
                class="confidence-fill"
                style="width: {(scoringResult
                  ? scoringResult.confidence || 0
                  : analysisResult.confidence) * 100}%"
              ></div>
            </div>
            <span class="confidence-value"
              >{Math.round(
                (scoringResult
                  ? scoringResult.confidence || 0
                  : analysisResult.confidence) * 100,
              )}%</span
            >
          </div>
        </div>

        <!-- 統合分析・詳細スコア表示 -->
        <div class="analysis-results-card card">
          <h2>分析結果と詳細スコア</h2>
          <div class="analysis-content">
            <!-- RadarChart -->
            <div class="analysis-chart-section">
              <h3>音象徴分析</h3>
              <div class="chart-container">
                <RadarChart
                  data={scoringResult ? null : analysisResult.impressionScores}
                  scoringData={scoringResult?.scoring?.categoryScores || null}
                  confidence={scoringResult?.scoring?.confidence ||
                    analysisResult.confidence}
                  size={Math.min(350, window.innerWidth - 60)}
                />
              </div>
            </div>

            <!-- ScoreDisplay (ドーナツチャートのみ) -->
            {#if scoringResult && scoringResult.scoring}
              <div class="detailed-score-section">
                <h3>詳細スコア</h3>
                <div class="score-container">
                  <ScoreDisplay
                    scoringResult={scoringResult.scoring}
                    size={Math.min(400, window.innerWidth - 80)}
                    showDetails={false}
                  />
                </div>
              </div>
            {/if}
          </div>
        </div>

        <!-- カテゴリフィルターとスコア表示 -->
        {#if scoringResult && scoringResult.scoring}
          <div class="category-analysis-card card">
            <h2>カテゴリ分析</h2>
            <ScoreDisplay
              scoringResult={scoringResult.scoring}
              size={Math.min(400, window.innerWidth - 80)}
              showDetails={true}
            />
          </div>
        {/if}

        <!-- Details -->
        <div class="details-card card">
          <h2>詳細分析</h2>

          <!-- Phoneme Analysis -->
          {#if analysisResult.phonemeAnalysis}
            <div class="analysis-section">
              <h3>音素分析</h3>

              {#if Object.keys(analysisResult.phonemeAnalysis.consonants).length > 0}
                <div class="phoneme-category">
                  <h4>子音</h4>
                  <div class="tag-container">
                    {#each Object.entries(analysisResult.phonemeAnalysis.consonants) as [phoneme, impressions]}
                      <div class="phoneme-group">
                        <span class="phoneme-label">{phoneme}</span>
                        {#each [...new Set(impressions)] as impression}
                          <span class="impression-tag consonant"
                            >{impression}</span
                          >
                        {/each}
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}

              {#if Object.keys(analysisResult.phonemeAnalysis.vowels).length > 0}
                <div class="phoneme-category">
                  <h4>母音</h4>
                  <div class="tag-container">
                    {#each Object.entries(analysisResult.phonemeAnalysis.vowels) as [phoneme, impressions]}
                      <div class="phoneme-group">
                        <span class="phoneme-label">{phoneme}</span>
                        {#each [...new Set(impressions)] as impression}
                          <span class="impression-tag vowel">{impression}</span>
                        {/each}
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}

              {#if Object.keys(analysisResult.phonemeAnalysis.special).length > 0}
                <div class="phoneme-category">
                  <h4>特殊音</h4>
                  <div class="tag-container">
                    {#each Object.entries(analysisResult.phonemeAnalysis.special) as [phoneme, impressions]}
                      <div class="phoneme-group">
                        <span class="phoneme-label">{phoneme}</span>
                        {#each [...new Set(impressions)] as impression}
                          <span class="impression-tag special"
                            >{impression}</span
                          >
                        {/each}
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}
            </div>
          {/if}

          <!-- Structure Analysis -->
          {#if analysisResult.details && Object.keys(analysisResult.details).length > 0}
            <div class="analysis-section">
              <h3>構造分析</h3>
              <div class="tag-container">
                {#each Object.entries(analysisResult.details) as [category, words]}
                  {#if words.length > 0}
                    <div class="structure-group">
                      <span class="category-label"
                        >{category === "start"
                          ? "開始音"
                          : category === "end"
                            ? "終了音"
                            : category === "length"
                              ? "長さ"
                              : category === "repetition"
                                ? "繰り返し"
                                : category}</span
                      >
                      {#each [...new Set(words)] as word}
                        <span class="impression-tag structure">{word}</span>
                      {/each}
                    </div>
                  {/if}
                {/each}
              </div>
            </div>
          {/if}
        </div>
      </section>
    {/if}

    <!-- Welcome Message -->
    {#if !analysisResult && !isAnalyzing && !input}
      <div class="welcome-message">
        <h2>音象徴分析へようこそ</h2>
        <p>
          ひらがな・カタカナで言葉を入力すると、その音の印象を5つの軸で分析します。
        </p>
        <ul class="feature-list">
          <li>✨ <strong>明るさ</strong> - 音の明暗を測定</li>
          <li>🏋️ <strong>重厚さ</strong> - 音の重みを測定</li>
          <li>🪶 <strong>柔らかさ</strong> - 音の質感を測定</li>
          <li>⚡ <strong>鋭さ</strong> - 音の切れ味を測定</li>
          <li>🎈 <strong>軽やかさ</strong> - 音の軽快さを測定</li>
        </ul>
      </div>
    {/if}
  </main>
</div>

<style>
  /* Global Styles */
  :global(body) {
    margin: 0;
    font-family:
      "Hiragino Kaku Gothic ProN",
      "Hiragino Sans",
      Meiryo,
      system-ui,
      -apple-system,
      sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
  }

  /* App Container */
  .app-container {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    gap: 24px;
  }

  /* Header */
  .app-header {
    text-align: center;
    color: white;
    margin-bottom: 20px;
  }

  .app-title {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0 0 8px 0;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  }

  .app-subtitle {
    font-size: 1.1rem;
    margin: 0;
    opacity: 0.9;
    font-weight: 300;
  }

  /* System Status */
  .system-status {
    background: #fef3c7;
    border: 1px solid #fde68a;
    border-radius: 8px;
    padding: 8px 16px;
    margin-top: 12px;
    text-align: center;
    font-size: 0.9rem;
    font-weight: 500;
    animation: fadeIn 0.3s ease;
  }

  .system-status.warning {
    background: #fef3c7;
    border-color: #fde68a;
    color: #d97706;
  }

  .system-status.error {
    background: #fee2e2;
    border-color: #fecaca;
    color: #dc2626;
  }

  /* Error Message */
  .error-message {
    background: #fee2e2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 16px;
    color: #dc2626;
    text-align: center;
    animation: fadeIn 0.3s ease;
  }

  /* Fallback Notice */
  .fallback-notice {
    background: #e0f2fe;
    border: 1px solid #b3e5fc;
    border-radius: 8px;
    padding: 12px;
    color: #0277bd;
    text-align: center;
    font-size: 0.9rem;
    animation: fadeIn 0.3s ease;
  }

  .fallback-notice p {
    margin: 0;
  }

  /* Main Content */
  .main-content {
    display: grid;
    gap: 24px;
    flex: 1;
  }

  .input-section {
    display: flex;
    justify-content: center;
  }

  /* Loading State */
  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 40px;
    color: white;
    text-align: center;
  }

  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 4px solid rgba(255, 255, 255, 0.3);
    border-top: 4px solid white;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  /* Results Section */
  .results-section {
    display: grid;
    gap: 24px;
    animation: fadeIn 0.5s ease;
  }

  /* Card Base Styles */
  .card {
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: box-shadow 0.3s ease;
  }

  .card:hover {
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
  }

  .summary-card {
    background: linear-gradient(135deg, #fff8e1 0%, #e8f5e8 100%);
  }

  .summary-card h2,
  .analysis-results-card h2,
  .category-analysis-card h2,
  .details-card h2 {
    margin: 0 0 16px 0;
    font-size: 1.25rem;
    font-weight: 600;
    color: #374151;
  }

  .summary-text {
    font-size: 1.1rem;
    line-height: 1.6;
    color: #4b5563;
    margin: 0 0 16px 0;
  }

  /* Confidence Indicator */
  .confidence-indicator {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
  }

  .confidence-label {
    font-weight: 500;
    color: #6b7280;
    white-space: nowrap;
  }

  .confidence-bar {
    flex: 1;
    height: 6px;
    background: #e5e7eb;
    border-radius: 3px;
    overflow: hidden;
  }

  .confidence-fill {
    height: 100%;
    background: linear-gradient(90deg, #f59e0b 0%, #10b981 50%, #059669 100%);
    border-radius: 3px;
    transition: width 0.5s ease;
  }

  .confidence-value {
    font-weight: 600;
    color: #059669;
    white-space: nowrap;
  }

  /* Summary Block Styles */
  .summary-block {
    margin-bottom: 16px;
  }

  .summary-block h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 8px;
  }

  .summary-block:last-of-type {
    margin-bottom: 0;
  }

  /* Analysis Results Layout */
  .analysis-content {
    display: grid;
    gap: 24px;
    grid-template-columns: 1fr;
  }

  .analysis-chart-section,
  .detailed-score-section {
    display: flex;
    flex-direction: column;
  }

  .analysis-chart-section h3,
  .detailed-score-section h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #4a5568;
    margin: 0 0 16px 0;
    padding-bottom: 8px;
    border-bottom: 2px solid #e5e7eb;
  }

  /* Chart Container */
  .chart-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px 0;
  }

  .score-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px 0;
  }

  /* Details Styles */
  .analysis-section {
    margin-bottom: 24px;
  }

  .analysis-section h3 {
    font-size: 1.1rem;
    font-weight: 600;
    color: #374151;
    margin: 0 0 12px 0;
    padding-bottom: 8px;
    border-bottom: 2px solid #e5e7eb;
  }

  .phoneme-category,
  .structure-group {
    margin-bottom: 16px;
  }

  .phoneme-category h4 {
    font-size: 1rem;
    font-weight: 500;
    color: #6b7280;
    margin: 0 0 8px 0;
  }

  .tag-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .phoneme-group,
  .structure-group {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .phoneme-label,
  .category-label {
    background: #f3f4f6;
    color: #374151;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.875rem;
    font-weight: 600;
    border: 1px solid #d1d5db;
  }

  .impression-tag {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 500;
    border: 1px solid transparent;
  }

  .impression-tag.consonant {
    background: #dbeafe;
    color: #1e40af;
    border-color: #bfdbfe;
  }

  .impression-tag.vowel {
    background: #fef3c7;
    color: #d97706;
    border-color: #fde68a;
  }

  .impression-tag.special {
    background: #ecfdf5;
    color: #065f46;
    border-color: #a7f3d0;
  }

  .impression-tag.structure {
    background: #f3e8ff;
    color: #7c3aed;
    border-color: #ddd6fe;
  }

  /* Welcome Message */
  .welcome-message {
    background: white;
    border-radius: 12px;
    padding: 32px;
    text-align: center;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    animation: fadeIn 0.5s ease;
  }

  .welcome-message h2 {
    font-size: 1.5rem;
    margin: 0 0 16px 0;
    color: #374151;
  }

  .welcome-message p {
    color: #6b7280;
    margin: 0 0 24px 0;
    line-height: 1.6;
  }

  .feature-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 12px;
    text-align: left;
    max-width: 400px;
    margin: 0 auto;
  }

  .feature-list li {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #4b5563;
    line-height: 1.4;
  }

  /* Animations */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .app-container {
      padding: 16px;
      gap: 20px;
    }

    .app-title {
      font-size: 2rem;
    }

    .app-subtitle {
      font-size: 1rem;
    }

    .card,
    .welcome-message {
      padding: 20px;
    }

    .tag-container {
      gap: 6px;
    }

    .impression-tag {
      padding: 3px 8px;
      font-size: 0.75rem;
    }

    .confidence-indicator {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }

    .confidence-bar {
      height: 8px;
    }

    .toggle-button {
      padding: 10px 20px;
      font-size: 0.85rem;
    }
  }

  @media (max-width: 480px) {
    .app-container {
      padding: 12px;
    }

    .app-title {
      font-size: 1.75rem;
    }

    .card,
    .welcome-message {
      padding: 16px;
    }

    .phoneme-group,
    .structure-group {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }
  }

  /* Dark Mode Support */
  @media (prefers-color-scheme: dark) {
    :global(body) {
      background: linear-gradient(135deg, #1e3a8a 0%, #581c87 100%);
    }

    .card,
    .welcome-message {
      background: #1f2937;
      color: #e5e5e5;
      border-color: #374151;
    }

    .summary-card {
      background: linear-gradient(135deg, #374151 0%, #1f2937 100%);
    }

    .summary-card h2,
    .analysis-results-card h2,
    .category-analysis-card h2,
    .details-card h2,
    .welcome-message h2 {
      color: #f9fafb;
    }

    .analysis-chart-section h3,
    .detailed-score-section h3 {
      color: #f9fafb;
      border-bottom-color: #374151;
    }

    .summary-text,
    .welcome-message p {
      color: #d1d5db;
    }

    .analysis-section h3 {
      color: #f9fafb;
      border-bottom-color: #374151;
    }

    .phoneme-category h4 {
      color: #9ca3af;
    }

    .phoneme-label,
    .category-label {
      background: #374151;
      color: #e5e5e5;
      border-color: #4b5563;
    }

    .impression-tag.consonant {
      background: #1e3a8a;
      color: #93c5fd;
      border-color: #3b82f6;
    }

    .impression-tag.vowel {
      background: #92400e;
      color: #fbbf24;
      border-color: #f59e0b;
    }

    .impression-tag.special {
      background: #581c87;
      color: #c4b5fd;
      border-color: #8b5cf6;
    }

    .impression-tag.structure {
      background: #064e3b;
      color: #6ee7b7;
      border-color: #10b981;
    }

    .feature-list li {
      color: #d1d5db;
    }

    .summary-block h3 {
      color: #f9fafb;
    }
  }

  /* Mobile Layout - スタック表示 */
  @media (max-width: 767px) {
    .results-section {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .accordion-content {
      flex-direction: column;
      gap: 16px;
    }
  }

  /* Tablet Layout */
  @media (min-width: 768px) {
    .app-container {
      max-width: 1200px;
      padding: 24px;
    }

    .results-section {
      gap: 24px;
    }

    .summary-card {
      grid-column: 1 / -1;
    }

    .analysis-results-card,
    .category-analysis-card,
    .details-card {
      grid-column: 1 / -1;
    }

    /* タブレットでは縦積み */
    .analysis-content {
      grid-template-columns: 1fr;
      gap: 20px;
    }
  }

  /* Desktop Layout */
  @media (min-width: 1024px) {
    .app-container {
      padding: 32px;
    }

    .results-section {
      display: grid;
      grid-template-areas:
        "summary summary"
        "analysis-results analysis-results"
        "category-analysis category-analysis"
        "details details";
      gap: 32px;
    }

    .summary-card {
      grid-area: summary;
    }

    .analysis-results-card {
      grid-area: analysis-results;
    }

    .category-analysis-card {
      grid-area: category-analysis;
    }

    .details-card {
      grid-area: details;
    }

    /* PC幅では横並び表示 */
    .analysis-content {
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      align-items: start;
    }

    /* PC表示でのチャートサイズ調整 */
    .chart-container,
    .score-container {
      padding: 16px 0;
    }
  }
</style>
