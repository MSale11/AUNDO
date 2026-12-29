import { readFile } from "node:fs/promises";
import path from "node:path";
import { getUploadDirectory } from "@/admin/upload";

const filenamePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|png|webp)$/;
const contentTypes = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;

  if (!filenamePattern.test(filename)) {
    return new Response("Not found", { status: 404 });
  }

  const extension = filename.split(".").pop() as keyof typeof contentTypes;

  try {
    const image = await readFile(path.join(getUploadDirectory(), filename));
    return new Response(image, {
      headers: {
        "content-type": contentTypes[extension],
        "content-length": String(image.byteLength),
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
