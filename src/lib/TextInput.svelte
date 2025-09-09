<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  
  export let value: string = '';
  export let placeholder: string = 'ひらがなを入力してください';
  export let debounceMs: number = 300;
  export let maxLength: number = 50;

  const dispatch = createEventDispatcher<{
    input: string;
    analyze: string;
  }>();

  let debounceTimer: number;
  let inputElement: HTMLInputElement;
  let lastAnalyzedValue: string = '';

  // ひらがな・カタカナ・長音記号・促音のみを許可するフィルタ
  function filterJapaneseText(text: string): string {
    return text.replace(/[^ぁ-んァ-ヴ]/g, '').substring(0, maxLength);
  }

  // 入力ハンドラ - シンプルなアプローチ
  function handleInput(event: Event) {
    const target = event.target as HTMLInputElement;
    const inputValue = target.value;
    const filteredValue = filterJapaneseText(inputValue);
    
    // フィルタリングで値が変わった場合
    if (inputValue !== filteredValue) {
      target.value = filteredValue;
    }
    
    value = filteredValue;
    dispatch('input', value);
    
    // デバウンス処理
    clearTimeout(debounceTimer);
    if (value.trim() && value !== lastAnalyzedValue) {
      debounceTimer = setTimeout(() => {
        lastAnalyzedValue = value;
        dispatch('analyze', value);
      }, debounceMs);
    }
  }

  // 貼り付け時の処理
  function handlePaste(event: ClipboardEvent) {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    const filtered = filterJapaneseText(pastedText);
    
    // 現在の選択範囲を取得
    const start = inputElement.selectionStart || 0;
    const end = inputElement.selectionEnd || 0;
    
    // 新しい値を構築
    const newValue = value.substring(0, start) + filtered + value.substring(end);
    value = filterJapaneseText(newValue);
    
    dispatch('input', value);
    
    clearTimeout(debounceTimer);
    if (value.trim() && value !== lastAnalyzedValue) {
      debounceTimer = setTimeout(() => {
        lastAnalyzedValue = value;
        dispatch('analyze', value);
      }, debounceMs);
    }
  }

  // クリア機能
  function clearInput() {
    value = '';
    lastAnalyzedValue = '';
    clearTimeout(debounceTimer);
    if (inputElement) {
      inputElement.value = '';
    }
    inputElement?.focus();
    dispatch('input', value);
  }

  // バリデーション
  $: isValid = value.length > 0 && /[ひらがなカタカナ]/.test(value);
  $: charCount = value.length;
  $: remainingChars = maxLength - charCount;

  // サンプルテキスト
  const sampleTexts = ['さくら', 'つばめ', 'かぜ', 'ひかり', 'みどり', 'そら'];
  
  function insertSample(sample: string) {
    value = sample;
    if (inputElement) {
      inputElement.value = sample;
    }
    dispatch('input', value);
    
    clearTimeout(debounceTimer);
    if (value !== lastAnalyzedValue) {
      lastAnalyzedValue = value;
      dispatch('analyze', value);
    }
  }
</script>

<div class="text-input-container">
  <div class="input-wrapper">
    <input
      bind:this={inputElement}
      value={value}
      type="text"
      class="text-input"
      class:valid={isValid}
      class:invalid={!isValid && value.length > 0}
      {placeholder}
      on:input={handleInput}
      on:paste={handlePaste}
      maxlength={maxLength}
      autocomplete="off"
      spellcheck="false"
    />
    
    {#if value}
      <button
        type="button"
        class="clear-button"
        on:click={clearInput}
        aria-label="入力をクリア"
      >
        ×
      </button>
    {/if}
  </div>

  <div class="input-meta">
    <div class="char-counter" class:warning={remainingChars <= 10}>
      {charCount} / {maxLength}
    </div>
    
    {#if !isValid && value.length > 0}
      <div class="validation-message">
        ひらがなまたはカタカナを入力してください
      </div>
    {/if}
  </div>

  <!-- サンプルテキスト -->
  <div class="sample-texts">
    <span class="sample-label">サンプル:</span>
    {#each sampleTexts as sample}
      <button
        type="button"
        class="sample-button"
        on:click={() => insertSample(sample)}
      >
        {sample}
      </button>
    {/each}
  </div>

  <!-- 入力ガイド -->
  <div class="input-guide">
    <details>
      <summary>入力について</summary>
      <ul>
        <li>ひらがな・カタカナのみ入力可能です</li>
        <li>長音記号（ー）と促音（っ）も使用できます</li>
        <li>最大{maxLength}文字まで入力できます</li>
        <li>入力中は自動的に分析が実行されます</li>
      </ul>
    </details>
  </div>
</div>

<style>
  .text-input-container {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
  }

  .input-wrapper {
    position: relative;
    margin-bottom: 8px;
  }

  .text-input {
    width: 100%;
    padding: 12px 16px;
    font-size: 18px;
    line-height: 1.5;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    transition: all 0.2s ease;
    font-family: 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', Meiryo, sans-serif;
    background: white;
  }

  .text-input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  .text-input.valid {
    border-color: #10b981;
  }

  .text-input.invalid {
    border-color: #ef4444;
  }

  .clear-button {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: #6b7280;
    color: white;
    border: none;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .clear-button:hover {
    background: #4b5563;
  }

  .input-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    font-size: 12px;
    min-height: 20px;
  }

  .char-counter {
    color: #6b7280;
  }

  .char-counter.warning {
    color: #f59e0b;
    font-weight: 500;
  }

  .validation-message {
    color: #ef4444;
    font-weight: 500;
  }

  .sample-texts {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }

  .sample-label {
    font-size: 14px;
    color: #6b7280;
    font-weight: 500;
  }

  .sample-button {
    background: #f3f4f6;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    padding: 4px 12px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: #374151;
  }

  .sample-button:hover {
    background: #e5e7eb;
    border-color: #9ca3af;
  }

  .sample-button:active {
    transform: scale(0.98);
  }

  .input-guide {
    margin-top: 16px;
  }

  .input-guide details {
    font-size: 13px;
    color: #6b7280;
  }

  .input-guide summary {
    cursor: pointer;
    font-weight: 500;
    margin-bottom: 8px;
  }

  .input-guide summary:hover {
    color: #374151;
  }

  .input-guide ul {
    margin: 0;
    padding-left: 20px;
    list-style-type: disc;
  }

  .input-guide li {
    margin-bottom: 4px;
  }

  /* レスポンシブ対応 */
  @media (max-width: 768px) {
    .text-input {
      font-size: 16px; /* iOS Safariのズームを防ぐ */
      padding: 10px 14px;
    }

    .sample-texts {
      gap: 6px;
    }

    .sample-button {
      padding: 3px 10px;
      font-size: 13px;
    }
  }

  /* ダークモード対応 */
  @media (prefers-color-scheme: dark) {
    .text-input {
      background: #1f2937;
      border-color: #374151;
      color: #e5e5e5;
    }

    .text-input:focus {
      border-color: #60a5fa;
      box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.1);
    }

    .text-input.valid {
      border-color: #34d399;
    }

    .text-input.invalid {
      border-color: #f87171;
    }

    .sample-button {
      background: #374151;
      border-color: #4b5563;
      color: #e5e5e5;
    }

    .sample-button:hover {
      background: #4b5563;
      border-color: #6b7280;
    }
  }
</style>