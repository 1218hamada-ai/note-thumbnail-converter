/**
 * Note ヘッダー画像の仕様
 * - 出力サイズ: 1280x670px (Noteの推奨サイズ)
 * - 入力想定: 16:9 (YouTubeサムネイル, 例: 1280x720, 1920x1080)
 *
 * 変換ロジック:
 * 16:9 (≈1.778:1) は Note (≈1.910:1) より縦長のため、
 * 高さ670pxに合わせて縮小すると左右に余白が生まれる。
 * この余白を、元画像を拡大＋ぼかし処理した背景で自然に埋める。
 */

const OUTPUT_WIDTH = 1280;
const OUTPUT_HEIGHT = 670;
const BLUR_RADIUS = 25; // px - 背景ぼかしの強さ

export interface ProcessedImage {
  canvas: HTMLCanvasElement;
  originalWidth: number;
  originalHeight: number;
}

/**
 * 画像ファイルを読み込み、HTMLImageElement として返す
 */
export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('画像の読み込みに失敗しました'));
    };
    img.src = URL.createObjectURL(file);
  });
}

/**
 * メインの変換処理
 * 1. 背景: 元画像を Canvas 全体を覆うよう拡大し、ぼかしをかけて描画
 * 2. 前景: 元画像を高さ基準で縮小し、Canvas 中央に配置（影付き）
 */
export function processImage(img: HTMLImageElement): ProcessedImage {
  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_WIDTH;
  canvas.height = OUTPUT_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context を取得できませんでした');

  // --- Step 1: ぼかし背景の描画 ---
  drawBlurredBackground(ctx, img);

  // --- Step 2: 前景（メイン画像）の描画 ---
  drawForeground(ctx, img);

  return {
    canvas,
    originalWidth: img.naturalWidth,
    originalHeight: img.naturalHeight,
  };
}

/**
 * 背景: 元画像を Canvas 全体を覆うよう拡大 (cover) し、ぼかし処理して描画
 */
function drawBlurredBackground(ctx: CanvasRenderingContext2D, img: HTMLImageElement): void {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = OUTPUT_WIDTH / OUTPUT_HEIGHT;

  let drawWidth: number;
  let drawHeight: number;

  // "cover" ロジック: Canvas 全体を覆う最小サイズに拡大
  if (imgRatio > canvasRatio) {
    // 画像が横長 → 高さ合わせ
    drawHeight = OUTPUT_HEIGHT;
    drawWidth = drawHeight * imgRatio;
  } else {
    // 画像が縦長 → 幅合わせ
    drawWidth = OUTPUT_WIDTH;
    drawHeight = drawWidth / imgRatio;
  }

  const drawX = (OUTPUT_WIDTH - drawWidth) / 2;
  const drawY = (OUTPUT_HEIGHT - drawHeight) / 2;

  ctx.save();
  ctx.filter = `blur(${BLUR_RADIUS}px) brightness(0.85)`;
  // ぼかしの端がはみ出ないよう、少し余分に大きく描画
  const overflow = BLUR_RADIUS * 2;
  ctx.drawImage(
    img,
    drawX - overflow,
    drawY - overflow,
    drawWidth + overflow * 2,
    drawHeight + overflow * 2,
  );
  ctx.restore();
}

/**
 * 前景: 元画像を高さ基準で Canvas 内に収め (contain) 、中央配置
 * 軽いシャドウをつけて背景から浮き上がらせる
 */
function drawForeground(ctx: CanvasRenderingContext2D, img: HTMLImageElement): void {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = OUTPUT_WIDTH / OUTPUT_HEIGHT;

  let drawWidth: number;
  let drawHeight: number;

  // "contain" ロジック: Canvas 内に完全に収まる最大サイズ
  if (imgRatio > canvasRatio) {
    // 画像が横長 → 幅合わせ
    drawWidth = OUTPUT_WIDTH;
    drawHeight = drawWidth / imgRatio;
  } else {
    // 画像が縦長（YouTubeサムネ16:9の典型パターン）→ 高さ合わせ
    drawHeight = OUTPUT_HEIGHT;
    drawWidth = drawHeight * imgRatio;
  }

  const drawX = (OUTPUT_WIDTH - drawWidth) / 2;
  const drawY = (OUTPUT_HEIGHT - drawHeight) / 2;

  // ドロップシャドウで前景を浮かせる
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  ctx.restore();
}

/**
 * Canvas を Blob に変換してダウンロード
 */
export function downloadCanvas(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg' = 'png',
  quality: number = 0.92,
): void {
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const extension = format === 'png' ? 'png' : 'jpg';

  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `note-header-${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    mimeType,
    quality,
  );
}
