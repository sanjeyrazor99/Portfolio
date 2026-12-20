import { Color, MathUtils, SRGBColorSpace } from "three";

export type FavoriteParticleFrame = {
  positions: Float32Array;
  colors: Float32Array;
  lightColors: Float32Array;
  sizes: Float32Array;
  lightSizes: Float32Array;
};

export async function loadFavoriteParticleFrame(url: string, count: number): Promise<FavoriteParticleFrame> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const aspect = image.naturalWidth / image.naturalHeight;
  const columns = Math.max(1, Math.floor(Math.sqrt(count * aspect)));
  const rows = Math.ceil(count / columns);
  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image sampling unavailable");
  context.drawImage(image, 0, 0, columns, rows);
  const pixels = context.getImageData(0, 0, columns, rows).data;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const lightColors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const lightSizes = new Float32Array(count);
  const width = Math.min(4.15, 2.9 * aspect);
  const height = width / aspect;
  const color = new Color();
  const spacing = MathUtils.clamp(Math.sqrt(aspect / 1.45), .72, 1);
  for (let index = 0; index < count; index++) {
    const x = index % columns;
    const y = Math.floor(index / columns);
    const offset = index * 4;
    const r = pixels[offset] / 255;
    const g = pixels[offset + 1] / 255;
    const b = pixels[offset + 2] / 255;
    const luminance = r * .299 + g * .587 + b * .114;
    const offset3 = index * 3;
    positions[offset3] = ((x + .5) / columns - .5) * width;
    positions[offset3 + 1] = (.5 - (y + .5) / rows) * height;
    positions[offset3 + 2] = (luminance - .5) * .18;
    const contrast = MathUtils.clamp(.035 + Math.pow(luminance, .66) * .965, .035, 1);
    const chroma = .80;
    color.setRGB(
      MathUtils.clamp(contrast + (r - luminance) * chroma, 0, 1),
      MathUtils.clamp(contrast + (g - luminance) * chroma, 0, 1),
      MathUtils.clamp(contrast + (b - luminance) * chroma, 0, 1),
      SRGBColorSpace,
    );
    colors.set([color.r, color.g, color.b], offset3);
    sizes[index] = (.86 + luminance * .48) * spacing;
    // On a pale background, retain the shadow detail and keep highlights
    // below the paper color so the photographic mosaic stays legible.
    const lightTone = .02 + Math.pow(luminance, 1.17) * .76;
    color.setRGB(
      MathUtils.clamp(lightTone + (r - luminance) * .86, 0, .92),
      MathUtils.clamp(lightTone + (g - luminance) * .86, 0, .92),
      MathUtils.clamp(lightTone + (b - luminance) * .86, 0, .92),
      SRGBColorSpace,
    );
    lightColors.set([color.r, color.g, color.b], offset3);
    lightSizes[index] = (1.28 - luminance * .27) * spacing;
  }
  return { positions, colors, lightColors, sizes, lightSizes };
}
