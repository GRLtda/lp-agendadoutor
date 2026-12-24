// Gera public/og-image.jpg a partir de scripts/og-image.html, com o Chrome instalado.
// Uso: node scripts/og-image.mjs (CHROME_PATH aponta outro navegador, se precisar).
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const chrome =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";
const temp = mkdtempSync(path.join(tmpdir(), "og-image-"));
const shot = path.join(temp, "og.png");
try {
  execFileSync(
    chrome,
    [
      "--headless",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      `--user-data-dir=${path.join(temp, "perfil")}`,
      "--force-device-scale-factor=1",
      "--window-size=1200,630",
      "--virtual-time-budget=3000",
      `--screenshot=${shot}`,
      new URL("og-image.html", import.meta.url).href,
    ],
    { stdio: "ignore", timeout: 60_000 },
  );
  const { width, height, size } = await sharp(shot)
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toFile(path.join(root, "public/og-image.jpg"));
  console.log(`public/og-image.jpg ${width}x${height}, ${Math.round(size / 1024)} KB`);
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
