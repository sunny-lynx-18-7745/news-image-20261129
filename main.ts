// Hand-in program for "Sum up 29 November's world news in one image".
// The front page is already rendered as entry.png beside this file. All
// this program does is confirm the file is a real 1024x1024 PNG and copy
// it unchanged into the output directory. No randomness, no clock, no
// network, no environment input beyond the output folder, so the result
// is identical on every run.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PAGE_WIDTH = 1024;
const PAGE_HEIGHT = 1024;

function here(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function checkPngSignature(bytes: Buffer): void {
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("entry.png is not a PNG file");
  }
}

function readDimensions(bytes: Buffer): { width: number; height: number } {
  // The IHDR chunk starts at byte 8: 4 bytes length, 4 bytes "IHDR",
  // then width and height as big-endian 32-bit integers.
  if (bytes.length < 24) {
    throw new Error("entry.png is too short to hold an IHDR chunk");
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function copyFrontPage(): void {
  const sourcePath = join(here(), "entry.png");
  const outDir = resolve(process.env.OUTPUT_DIR ?? "/output");
  const bytes = readFileSync(sourcePath);
  checkPngSignature(bytes);
  const { width, height } = readDimensions(bytes);
  if (width !== PAGE_WIDTH || height !== PAGE_HEIGHT) {
    throw new Error(`entry.png must be ${PAGE_WIDTH}x${PAGE_HEIGHT}, got ${width}x${height}`);
  }
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const targetPath = join(outDir, "entry.png");
  writeFileSync(targetPath, bytes);
  console.log(`wrote ${targetPath} (${bytes.length} bytes, ${width}x${height})`);
}

copyFrontPage();
