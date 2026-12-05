// Draws card.html into the 1200 by 630 social card of the storytelling cheat
// sheet (public/images/storytelling-cheatsheet/og.png) with headless Chrome.
// From the repo root:
//
//   npm run build:storytelling-cheatsheet-card
//
// Set CHROME_PATH if Google Chrome is not in /Applications.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(dir, "../../public/images/storytelling-cheatsheet/og.png");
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
// A fresh profile keeps headless Chrome away from the profile of a running Chrome.
const profile = mkdtempSync(path.join(tmpdir(), "storytelling-card-"));
try {
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1200,630",
    `--user-data-dir=${profile}`,
    `--screenshot=${out}`,
    pathToFileURL(path.join(dir, "card.html")).href,
  ], { stdio: "ignore" });
} finally {
  rmSync(profile, { recursive: true, force: true });
}
console.log(`wrote ${path.relative(process.cwd(), out)}`);
