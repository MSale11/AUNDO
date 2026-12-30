import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { AdminValidationError } from "./validation";

export const maximumImageBytes = 5 * 1024 * 1024;

export type ImageExtension = "jpg" | "png" | "webp";

export function detectImageExtension(
  bytes: Uint8Array,
  mimeType: string,
): ImageExtension {
  const isJpeg =
    bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (mimeType === "image/jpeg" && isJpeg) return "jpg";
  if (mimeType === "image/png" && isPng) return "png";
  if (mimeType === "image/webp" && isWebp) return "webp";

  throw new AdminValidationError(
    "Das Bild muss eine gültige JPEG-, PNG- oder WebP-Datei sein.",
  );
}

export function getUploadDirectory(): string {
  return path.resolve(
    process.env.UPLOAD_DIR ?? path.join(process.cwd(), ".data", "uploads"),
  );
}

export async function storeProductImage(
  file: File,
  directory = getUploadDirectory(),
): Promise<string> {
  if (file.size === 0) {
    throw new AdminValidationError("Die ausgewählte Bilddatei ist leer.");
  }

  if (file.size > maximumImageBytes) {
    throw new AdminValidationError("Das Bild darf höchstens 5 MiB groß sein.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = detectImageExtension(bytes, file.type.toLowerCase());
  const filename = `${randomUUID()}.${extension}`;
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), bytes, { flag: "wx" });

  return `/uploads/${filename}`;
}
