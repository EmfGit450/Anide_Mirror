import { watch } from "fs";
import { resolve } from "path";
import { cp } from "fs/promises";

const isProd = process.argv.includes("prod");
const isWatch = process.argv.includes("--watch");

console.log(`[build] Building in ${isProd ? "PRODUCTION" : "DEVELOPMENT"} mode\n`);

async function build() {
  try {
    const result = await Bun.build({
      entrypoints: ["./ts/main.ts"],
      outdir: "./dist",
      target: "browser",
      format: "esm",
      sourcemap: "external",
      minify: isProd,
    });

    if (!result.success) {
      console.error("[build] Build failed:");
      for (const log of result.logs) {
        console.error(log);
      }
      return;
    }

    if (isProd) {
      let html = await Bun.file("./editor.html").text();

      html = html.replace(
        '<script type="module" src="/ts/main.ts" defer></script>',
        '<script type="module" src="./main.js" defer></script>'
      );

      await Bun.write("./dist/editor.html", html);

      await cp("./css", "./dist/css", { recursive: true });

      console.log("[build] Production HTML and CSS prepared in dist/");
    }

    console.log("[build] Build succeeded");
  } catch (e) {
    console.error("Critical error:", e);
  }
}

await build();

if (isWatch) {
  console.log("[build] Watching for changes in ./ts...");

  //@ts-ignore (ignore unused var "eventType")
  watch(resolve("./ts"), { recursive: true }, async (eventType, filename) => {
    if (filename && filename.endsWith(".ts")) {
      console.log(`[build] Change detected in ${filename}. Rebuilding...`);
      await build();
    }
  });
}
