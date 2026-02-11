# Noteサムネイル変換アプリ (YouTube to Note Header Converter) 実装計画書

## 1. プロジェクト概要
YouTubeのサムネイル画像（16:9比率、通常1280x720）を、Noteの記事見出し画像サイズ（1280x670）に変換するWebアプリケーションです。
単純なリサイズによる上下のクロップ（切り捨て）を防ぐため、画像を縮小して全体を収め、余白部分を美しく処理します。

### ターゲット仕様
- **入力:** 16:9画像（例: 1280x720, 1920x1080）
- **出力:** 1280x670px（Note推奨サイズ）
- **デザインフィロソフィー:** モダン、ミニマル、パステルカラー、滑らかなアニメーション（App-like feel）

### 自動調整ロジック（重要）
YouTubeサムネイル（16:9）はNoteヘッダー（約1.91:1）より**縦長**です。
- **高さ合わせ:** 元画像の高さを670pxに縮小します（幅は約1191pxになります）。
- **余白処理:** 左右に約45pxずつの余白が生まれます。ここを白や黒で埋めるのではなく、**元画像を拡大・ぼかし処理した背景**として配置し、プレミアムな仕上がりにします（「いい感じに調整」）。

## 2. 技術スタック
- **Framework:** Vite + React (TypeScript推奨)
- **Styling:** Vanilla CSS (CSS Variables for theming, Flex/Grid)
- **Animation:** `framer-motion` (for micro-interactions)
- **Logic:** HTML5 Canvas API (for image processing)

## 3. デザインシステム
ユーザー体験を最優先し、以下の要素を取り入れます。
- **カラーパレット:** 
  - 背景: ソフトなオフホワイト (#F8F9FA) または 淡いパステルブルー (#E3F2FD)
  - アクセント: 鮮やかながら目に優しいブルーまたはパープル
  - カード: グラスモーフィズム（半透明、ぼかし）と角丸（Rounded-xl）
- **インタラクション:**
  - ドラッグ＆ドロップ領域のホバーエフェクト（バウンス、色変化）
  - ダウンロードボタンのクリック波紋効果
  - 処理完了時のスムーズなフェードイン

## 4. プロジェクト構成
```
note-thumbnail-converter/
├── index.html
├── package.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── components/
    │   ├── DropZone.tsx       # ファイルアップロード・D&D
    │   ├── CanvasPreview.tsx  # キャンバス描画・プレビュー表示
    │   └── ControlPanel.tsx   # ダウンロードボタン等の操作系
    ├── styles/
    │   ├── main.css           # グローバルスタイル・リセット
    │   └── theme.css          # CSS変数定義
    └── utils/
        └── imageProcessing.ts # キャンバス操作ロジック
```

## 5. ステップ別実装ガイド

### Step 1: プロジェクト初期化
```bash
npx create-vite@latest . --template react-ts
npm install framer-motion lucide-react
```
※ `lucide-react` はアイコン用

### Step 2: 基盤スタイル構築 (`src/styles/`)
1. **Reset & Base:** モダンなCSSリセットを適用。フォントはGoogle Fontsから「Inter」または「Noto Sans JP」を導入。
2. **Variables:** 色、スペース、角丸の変数を定義。
   ```css
   :root {
     --color-bg: #f0f4f8;
     --color-primary: #6366f1;
     --shadow-soft: 0 10px 30px -10px rgba(0,0,0,0.1);
     --radius-lg: 24px;
   }
   ```

### Step 3: コンポーネント実装
#### 3-1. DropZone (`DropZone.tsx`)
- 全画面、または中央に配置された大きなドロップエリア。
- `framer-motion` を使い、ファイルドラッグ時にエリアが拡大・強調されるアニメーションを実装。

#### 3-2. 画像処理ロジック (`imageProcessing.ts`)
- Canvasを作成 (width: 1280, height: 670)。
- **背景描画:** 入力画像をCanvas中央に配置し、サイズをCanvas全体を覆うように拡大 (cover)。`filter = 'blur(20px)'` を適用して描画。
- **前景描画:** 入力画像を高さ670pxに合わせて縮小 (contain)。Canvasの中央に配置。影 (shadow) をつけて背景から浮き上がらせる。
- これにより、左右の余白が自然な背景色で埋められます。

#### 3-3. プレビューと操作 (`CanvasPreview.tsx`, `ControlPanel.tsx`)
- 生成された画像をリアルタイムで表示。
- 「ダウンロード」ボタン配置。押下時にCanvasをPNG/JPGとして保存。

### Step 4: UI/UXの磨き込み
- アプリのロード時、各要素が順番にフェードインするStagger animation。
- ボタンホバー時のスケールアップ。
- スマートフォンでも操作しやすいレスポンシブ対応（Flexbox/Grid活用）。

### Step 5: SEO & Meta設定
- `index.html` に適切な `<title>`, `<meta name="description">` を設定。
- Note用ツールであることを明記。

## 6. コメントと品質基準
- **Whyの記述:** なぜその計算式なのか（例：1280x670のアスペクト比対応）をコメントに残す。
- **Future-proof:** 将来的にNoteの仕様が変わっても数値を変更しやすいよう、定数管理する。

---
**開発者へのメモ:** 
この計画書に従い、まずはディレクトリ移動 (`cd note-thumbnail-converter`) してから開発を開始してください。Viteサーバーを立ち上げながら、デザインの調整を行ってください。
