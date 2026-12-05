export interface CompressedImageResult {
  base64: string;
  mimeType: string;
  dataUrl: string;
  sizeKb: number;
  width: number;
  height: number;
}

/**
 * Compresses camera or gallery images in-browser so uploads stay under ~100 KB
 * on basic smartphones and patchy rural 2G/3G networks.
 */
export async function compressCropImage(file: File): Promise<CompressedImageResult> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Selected file is not a valid image.'));
    el.src = dataUrl;
  });

  const maxSide = 880;
  let targetW = img.width;
  let targetH = img.height;
  if (targetW > maxSide || targetH > maxSide) {
    if (targetW >= targetH) {
      targetH = Math.round((targetH / targetW) * maxSide);
      targetW = maxSide;
    } else {
      targetW = Math.round((targetW / targetH) * maxSide);
      targetH = maxSide;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image canvas is unavailable on this device.');
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);
  const mimeType = 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(mimeType, 0.72);
  const base64 = compressedDataUrl.replace(/^data:image\/jpeg;base64,/, '');
  const approxBytes = Math.round((base64.length * 3) / 4);

  return {
    base64,
    mimeType,
    dataUrl: compressedDataUrl,
    sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
    width: targetW,
    height: targetH,
  };
}
