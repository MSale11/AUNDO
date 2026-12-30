import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AdminValidationError } from "./validation";
import {
  detectImageExtension,
  maximumImageBytes,
  storeProductImage,
} from "./upload";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("product image uploads", () => {
  it("detects supported signatures", () => {
    expect(detectImageExtension(new Uint8Array([0xff, 0xd8, 0xff]), "image/jpeg")).toBe("jpg");
    expect(
      detectImageExtension(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        "image/png",
      ),
    ).toBe("png");
    expect(
      detectImageExtension(
        new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]),
        "image/webp",
      ),
    ).toBe("webp");
  });

  it("rejects mismatched mime types and signatures", () => {
    expect(() =>
      detectImageExtension(new Uint8Array([0xff, 0xd8, 0xff]), "image/png"),
    ).toThrow(AdminValidationError);
    expect(() =>
      detectImageExtension(new Uint8Array([60, 115, 118, 103]), "image/svg+xml"),
    ).toThrow(AdminValidationError);
  });

  it("stores a validated image under a random local name", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "sales-fce-upload-"));
    temporaryDirectories.push(directory);
    const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const file = new File([bytes], "brot.png", { type: "image/png" });
    const url = await storeProductImage(file, directory);
    const filename = url.replace("/uploads/", "");

    expect(filename).toMatch(/^[0-9a-f-]{36}\.png$/);
    expect(new Uint8Array(await readFile(path.join(directory, filename)))).toEqual(bytes);
  });

  it("rejects files above the size limit", async () => {
    const file = new File([new Uint8Array(maximumImageBytes + 1)], "large.png", {
      type: "image/png",
    });

    await expect(storeProductImage(file, "/unused")).rejects.toThrow(
      "höchstens 5 MiB",
    );
  });
});
