/**
 * Images for the PDFs. PDFKit only embeds JPEG and PNG, but the site's photos and screenshots are WebP, so they are
 * converted (and downsized, to keep the PDFs small) with sharp at build time. Nothing here ships to the browser.
 */
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..", "..");

export interface PdfImage {
  data: Buffer;
  width: number;
  height: number;
}

export interface Region {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ImageOptions {
  /** Maximum width in pixels. Smaller images are never enlarged. */
  width: number;
  quality?: number;
  crop?: Region;
  grayscale?: boolean;
}

/** A site-relative path such as /ivory/portrait.webp becomes a file under public/. */
export const publicFile = (sitePath: string): string => path.join(root, "public", sitePath.replace(/^\/+/, ""));

export async function jpeg(sitePath: string, o: ImageOptions): Promise<PdfImage> {
  let img = sharp(publicFile(sitePath));
  if (o.crop) img = img.extract(o.crop);
  img = img.resize({ width: o.width, withoutEnlargement: true });
  if (o.grayscale) img = img.grayscale();
  const { data, info } = await img.flatten({ background: "#ffffff" }).jpeg({ quality: o.quality ?? 80, mozjpeg: true }).toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

export interface BoxOptions {
  /** Final size in points; the bitmap is rendered at `scale` times this so it stays sharp when zoomed. */
  width: number;
  height: number;
  scale?: number;
  fit: "cover" | "contain";
  /** Page colour behind a "contain" image and behind transparent pixels. */
  background: string;
  quality?: number;
  /** Which part is kept when "cover" has to crop. */
  position?: "top" | "centre";
}

/** Fills an exact width x height box. SVGs are rasterised at a high density first. */
export async function jpegBox(sitePath: string, o: BoxOptions): Promise<PdfImage> {
  const scale = o.scale ?? 2.2;
  const file = publicFile(sitePath);
  const img = sharp(file, { density: file.endsWith(".svg") ? 300 : 72 }).resize({
    width: Math.round(o.width * scale),
    height: Math.round(o.height * scale),
    fit: o.fit,
    position: o.position === "top" ? "top" : "centre",
    background: o.background,
  });
  const { data, info } = await img.flatten({ background: o.background }).jpeg({ quality: o.quality ?? 78, mozjpeg: true }).toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** A PNG (keeps transparency), for the gold frame. */
export async function png(sitePath: string, width: number): Promise<PdfImage> {
  const { data, info } = await sharp(publicFile(sitePath)).resize({ width }).png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

export interface CvAssets {
  /** Head-and-shoulders crop of the site portrait, black and white, for the Modern CV. */
  portrait: PdfImage;
  /** Full portrait for the portfolio cover. */
  portraitFull: PdfImage;
  /** Any other image used by the portfolio, keyed by its site path. */
  images: Map<string, PdfImage>;
}

/** Crop of /ivory/portrait.webp (825 x 1100): the face and shoulders, in the 0.83 ratio the Modern CV photo uses. */
const PORTRAIT_CROP: Region = { left: 110, top: 60, width: 600, height: 719 };

export async function loadBaseAssets(): Promise<Pick<CvAssets, "portrait" | "portraitFull">> {
  const [portrait, portraitFull] = await Promise.all([
    jpeg("/ivory/portrait.webp", { width: 640, quality: 86, crop: PORTRAIT_CROP, grayscale: true }),
    jpeg("/ivory/portrait.webp", { width: 825, quality: 84, grayscale: true }),
  ]);
  return { portrait, portraitFull };
}
