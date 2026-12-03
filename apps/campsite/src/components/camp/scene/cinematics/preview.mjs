// Renders one cinematic of the built site to a strip of frames. Usage is in the README beside this.
import { parseArgs } from "node:util";

import { chromium } from "playwright";
import { preview } from "vite";

const PAGE = "/blog/posts/grow-and-the-games-that-taught-me-systems.html";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    beat: { type: "string", default: "0" },
    every: { type: "string", default: "250" },
    out: { type: "string", default: "camp-strip.png" },
    port: { type: "string", default: "4795" },
  },
});
const [order] = positionals;
const PORT = Number(values.port);
if (!order) {
  console.error(
    "usage: preview.mjs <presses,comma,separated> [--beat N|all] [--every MS] [--out FILE] [--port N]",
  );
  process.exit(1);
}

const server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: "warn" });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1640, height: 900 } });
  await page.addInitScript(() => {
    localStorage.setItem("soundEnabled", "false");
    localStorage.setItem("ambienceEnabled", "false");
  });
  page.on("pageerror", (error) => console.error("page error:", error.message));
  const query = new URLSearchParams({
    "camp-strip": order,
    beat: values.beat,
    every: values.every,
  });
  await page.goto(`http://localhost:${PORT}${PAGE}?${query}`, { waitUntil: "networkidle" });
  const strip = page.locator("[data-camp-strip]");
  await strip.waitFor();
  await page.waitForTimeout(400);
  console.log(await strip.locator("pre").first().innerText());
  await strip.evaluate((element) => {
    Object.assign(element.style, {
      position: "fixed",
      inset: "0 auto auto 0",
      zIndex: "99999",
      width: "1640px",
      background: "white",
    });
  });
  await strip.screenshot({ path: values.out });
  console.log(`wrote ${values.out}`);
} finally {
  await browser.close();
  await server.close();
}
