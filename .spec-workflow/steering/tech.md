# Technology Stack

## Project Type
音象徴分析Webアプリケーション - フロントエンドのみで動作するSPA（Single Page Application）

## Core Technologies

### Primary Language(s)
- **Language**: TypeScript 5.1+
- **Runtime/Compiler**: Node.js (開発環境のみ)、ブラウザ（実行環境）
- **Language-specific tools**: Vite（ビルドツール）、npm（パッケージマネージャー）

### Key Dependencies/Libraries
- **Svelte 5.38**: リアクティブUIフレームワーク、コンパイル時最適化による高パフォーマンス
- **@sveltejs/vite-plugin-svelte 6.0**: Vite環境でのSvelteサポート
- **Vite 7.0**: 高速な開発サーバーとビルドツール、ES modulesベース

### Application Architecture
- **アーキテクチャパターン**: コンポーネントベース（Svelte）+ モジュラー設計
- **データフロー**: 単方向データフロー（ユーザー入力 → 分析エンジン → 結果表示）
- **状態管理**: Svelteの内蔵リアクティブシステム（Svelte stores未使用、単一コンポーネント設計）
- **レンダリング**: クライアントサイドレンダリング（CSR）

### Data Storage (if applicable)
- **Primary storage**: 静的JSONファイル（rules.json）- 音象徴ルールの定義
- **Caching**: ブラウザキャッシュによる静的アセット管理
- **Data formats**: JSON（ルール定義）、TypeScriptオブジェクト（実行時データ）

### External Integrations (if applicable)
- **APIs**: 外部API依存なし（完全にオフライン動作）
- **Protocols**: HTTP/HTTPS（静的ファイル配信のみ）
- **Authentication**: 認証機能なし（公開Webアプリケーション）

### Monitoring & Dashboard Technologies (if applicable)
- **Dashboard Framework**: Svelte（単一ページアプリケーション）
- **Real-time Communication**: 不要（ローカル分析処理）
- **Visualization Libraries**: SVGネイティブ + CSS（レーダーチャート描画）
- **State Management**: Svelte内蔵リアクティブシステム

## Development Environment

### Build & Development Tools
- **Build System**: Vite（ES modules、TypeScript、Svelte統合ビルド）
- **Package Management**: npm
- **Development workflow**: Vite dev server（ホットリロード、TypeScriptコンパイル）

### Code Quality Tools
- **Static Analysis**: TypeScript型チェック（strict mode有効）
- **Formatting**: 未設定（プロジェクト拡張時に検討：Prettier推奨）
- **Testing Framework**: 未設定（Jest + @testing-library/svelte推奨）
- **Documentation**: インラインコメント + README

### Version Control & Collaboration
- **VCS**: Git
- **Branching Strategy**: 未定義（個人開発、必要に応じてGitHub Flow推奨）
- **Code Review Process**: 未定義（チーム拡張時に検討）

### Dashboard Development (if applicable)
- **Live Reload**: Vite HMR（Hot Module Replacement）
- **Port Management**: Vite設定（デフォルト5173、設定可能）
- **Multi-Instance Support**: 複数ポートでの並行実行可能

## Deployment & Distribution (if applicable)
- **Target Platform(s)**: モダンWebブラウザ（Chrome 90+、Firefox 88+、Safari 14+、Edge 90+）
- **Distribution Method**: 静的サイトホスティング（Netlify、Vercel、GitHub Pages等）
- **Installation Requirements**: モダンWebブラウザのみ（プラグイン不要）
- **Update Mechanism**: 静的サイト再デプロイによる更新

## Technical Requirements & Constraints

### Performance Requirements
- 音象徴分析処理: 100ms以内（1000文字以下の入力）
- レーダーチャート描画: 200ms以内
- 初期ロード時間: 2秒以内（3G接続）
- メモリ使用量: 50MB以下（ブラウザタブあたり）

### Compatibility Requirements  
- **Platform Support**: Windows 10+、macOS 10.15+、iOS 14+、Android 10+
- **Dependency Versions**: 
  - TypeScript 5.1+
  - Svelte 5.30+
  - Vite 6.0+
- **Standards Compliance**: ES2020、Web API Standards、CSS3

### Security & Compliance
- **Security Requirements**: 
  - XSS対策（Svelteの自動エスケープ機能）
  - CSP（Content Security Policy）設定
  - HTTPS配信推奨
- **Compliance Standards**: なし（個人データ収集なし）
- **Threat Model**: クライアントサイド実行のため、機密データの漏洩リスクは低い

### Scalability & Reliability
- **Expected Load**: 同時実行制限なし（クライアントサイド処理）
- **Availability Requirements**: 静的サイトホスティングの可用性に依存
- **Growth Projections**: ユーザー増加による追加サーバーリソース不要

## Technical Decisions & Rationale

### Decision Log
1. **Svelte選択**: 
   - 理由: コンパイル時最適化による小さなバンドルサイズ、学習コストの低さ
   - 代替案: React、Vue.js（より重い、複雑な状態管理が必要）
2. **フロントエンドオンリー設計**: 
   - 理由: シンプルな配備、サーバーコスト削減、オフライン対応
   - トレードオフ: 複雑な分析や大規模データセットには不適
3. **TypeScript採用**: 
   - 理由: 型安全性、開発者体験向上、リファクタリング支援
   - 評価基準: 開発効率 > 学習コスト

## Known Limitations

- **大規模テキスト処理**: 10,000文字以上の入力でパフォーマンス低下の可能性
- **音素変換精度**: 簡易的なひらがな→ローマ字変換、複雑な読み方（助詞等）の誤変換
- **音象徴ルールの学術的根拠**: rules.jsonの内容について学術的検証が不十分
- **多言語対応**: 日本語（ひらがな・カタカナ）のみサポート、他言語拡張には設計変更が必要